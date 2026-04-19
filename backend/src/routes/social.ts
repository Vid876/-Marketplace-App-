import { Router, Response } from 'express';
import { Types } from 'mongoose';
import { SocialPost } from '../models/SocialPost';
import { Follow } from '../models/Follow';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

router.post(
  '/',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { content, photos, visibility, lng, lat } = req.body as {
        content?: string;
        photos?: string[];
        visibility?: 'public' | 'private';
        lng?: number;
        lat?: number;
      };
      const loc =
        typeof lng === 'number' && typeof lat === 'number'
          ? { type: 'Point' as const, coordinates: [lng, lat] as [number, number] }
          : undefined;
      const post = await SocialPost.create({
        userId: req.user!.id,
        content: content ?? '',
        photos: photos ?? [],
        visibility: visibility ?? 'public',
        location: loc,
      });
      res.status(201).json({ post });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  },
);

router.get(
  '/feed',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const following = await Follow.find({ followerId: req.user!.id });
    const followingIds = following.map((f) => f.followingId);

    const { lng, lat, radius } = req.query as Record<string, string | undefined>;
    const lngNum = lng !== undefined ? Number(lng) : undefined;
    const latNum = lat !== undefined ? Number(lat) : undefined;
    const radiusNum = radius !== undefined ? Number(radius) : 10000;

    const EARTH_RADIUS_METERS = 6378100;
    const hasGeo =
      lngNum !== undefined &&
      latNum !== undefined &&
      !Number.isNaN(lngNum) &&
      !Number.isNaN(latNum);
    const publicClause: Record<string, unknown> = hasGeo
      ? {
          visibility: 'public',
          location: {
            $geoWithin: {
              $centerSphere: [
                [lngNum as number, latNum as number],
                radiusNum / EARTH_RADIUS_METERS,
              ],
            },
          },
        }
      : { visibility: 'public' };

    const posts = await SocialPost.find({
      $or: [
        { userId: { $in: followingIds } },
        publicClause,
        { userId: req.user!.id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('userId', 'name profilePhoto city');
    res.json({ posts });
  },
);

router.get('/:id', async (req, res: Response): Promise<void> => {
  const post = await SocialPost.findById(req.params.id).populate(
    'userId',
    'name profilePhoto city',
  );
  if (!post) {
    res.status(404).json({ error: 'post not found' });
    return;
  }
  res.json({ post });
});

router.post(
  '/:id/like',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const post = await SocialPost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ error: 'post not found' });
      return;
    }
    const uid = new Types.ObjectId(req.user!.id);
    const idx = post.likes.findIndex((l) => String(l) === req.user!.id);
    if (idx >= 0) post.likes.splice(idx, 1);
    else post.likes.push(uid);
    await post.save();
    res.json({ post });
  },
);

router.post(
  '/:id/comment',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { text } = req.body as { text?: string };
    if (!text) {
      res.status(400).json({ error: 'text is required' });
      return;
    }
    const post = await SocialPost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ error: 'post not found' });
      return;
    }
    post.comments.push({
      userId: new Types.ObjectId(req.user!.id),
      text,
      timestamp: new Date(),
    });
    await post.save();
    res.json({ post });
  },
);

router.delete(
  '/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const post = await SocialPost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ error: 'post not found' });
      return;
    }
    if (String(post.userId) !== req.user!.id) {
      res.status(403).json({ error: 'not your post' });
      return;
    }
    await post.deleteOne();
    res.json({ deleted: true });
  },
);

export default router;
