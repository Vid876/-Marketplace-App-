import { Router, Response } from 'express';
import { User } from '../models/User';
import { Follow } from '../models/Follow';
import { RequirementPost } from '../models/RequirementPost';
import { SocialPost } from '../models/SocialPost';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

router.get('/:id', async (req, res: Response): Promise<void> => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404).json({ error: 'user not found' });
    return;
  }
  res.json({ user });
});

router.put(
  '/me',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const allowed = [
      'name',
      'bio',
      'profilePhoto',
      'city',
      'district',
      'skills',
      'location',
    ] as const;
    const update: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in req.body) update[key] = (req.body as Record<string, unknown>)[key];
    }
    const user = await User.findByIdAndUpdate(req.user!.id, update, { new: true }).select(
      '-password',
    );
    if (!user) {
      res.status(404).json({ error: 'user not found' });
      return;
    }
    res.json({ user });
  },
);

router.get('/:id/posts', async (req, res: Response): Promise<void> => {
  const posts = await RequirementPost.find({ userId: req.params.id })
    .sort({ createdAt: -1 })
    .populate('category', 'name icon');
  res.json({ posts });
});

router.get('/:id/social-posts', async (req, res: Response): Promise<void> => {
  const posts = await SocialPost.find({ userId: req.params.id }).sort({ createdAt: -1 });
  res.json({ posts });
});

router.post(
  '/:id/follow',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (req.user!.id === req.params.id) {
      res.status(400).json({ error: 'cannot follow yourself' });
      return;
    }
    await Follow.updateOne(
      { followerId: req.user!.id, followingId: req.params.id },
      { $setOnInsert: { followerId: req.user!.id, followingId: req.params.id } },
      { upsert: true },
    );
    res.json({ following: true });
  },
);

router.delete(
  '/:id/follow',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    await Follow.deleteOne({ followerId: req.user!.id, followingId: req.params.id });
    res.json({ following: false });
  },
);

router.get('/:id/followers', async (req, res: Response): Promise<void> => {
  const rows = await Follow.find({ followingId: req.params.id }).populate(
    'followerId',
    'name profilePhoto city',
  );
  res.json({ followers: rows.map((r) => r.followerId) });
});

router.get('/:id/following', async (req, res: Response): Promise<void> => {
  const rows = await Follow.find({ followerId: req.params.id }).populate(
    'followingId',
    'name profilePhoto city',
  );
  res.json({ following: rows.map((r) => r.followingId) });
});

export default router;
