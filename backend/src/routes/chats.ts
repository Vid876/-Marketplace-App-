import { Router, Response } from 'express';
import { Types } from 'mongoose';
import { Chat } from '../models/Chat';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

router.post(
  '/',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { otherUserId, requirementPostId } = req.body as {
      otherUserId?: string;
      requirementPostId?: string;
    };
    if (!otherUserId) {
      res.status(400).json({ error: 'otherUserId is required' });
      return;
    }
    const me = new Types.ObjectId(req.user!.id);
    const other = new Types.ObjectId(otherUserId);
    let chat = await Chat.findOne({
      participants: { $all: [me, other], $size: 2 },
      ...(requirementPostId ? { requirementPostId } : {}),
    });
    if (!chat) {
      chat = await Chat.create({
        participants: [me, other],
        requirementPostId: requirementPostId ?? undefined,
        messages: [],
      });
    }
    res.json({ chat });
  },
);

router.get(
  '/',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const chats = await Chat.find({ participants: req.user!.id })
      .sort({ updatedAt: -1 })
      .populate('participants', 'name profilePhoto');
    res.json({ chats });
  },
);

router.get(
  '/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const chat = await Chat.findById(req.params.id).populate(
      'participants',
      'name profilePhoto',
    );
    if (!chat) {
      res.status(404).json({ error: 'chat not found' });
      return;
    }
    if (!chat.participants.some((p) => String((p as { _id?: unknown })._id ?? p) === req.user!.id)) {
      res.status(403).json({ error: 'not a participant' });
      return;
    }
    res.json({ chat });
  },
);

router.post(
  '/:id/messages',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { text } = req.body as { text?: string };
    if (!text) {
      res.status(400).json({ error: 'text is required' });
      return;
    }
    const chat = await Chat.findById(req.params.id);
    if (!chat) {
      res.status(404).json({ error: 'chat not found' });
      return;
    }
    if (!chat.participants.map(String).includes(req.user!.id)) {
      res.status(403).json({ error: 'not a participant' });
      return;
    }
    chat.messages.push({
      senderId: new Types.ObjectId(req.user!.id),
      text,
      timestamp: new Date(),
      read: false,
    });
    await chat.save();
    res.status(201).json({ chat });
  },
);

export default router;
