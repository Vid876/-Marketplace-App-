import { Router, Response } from 'express';
import { RequirementPost } from '../models/RequirementPost';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

router.post(
  '/',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        title,
        description,
        photos,
        category,
        subcategory,
        lng,
        lat,
        radius,
        constraints,
      } = req.body as {
        title?: string;
        description?: string;
        photos?: string[];
        category?: string;
        subcategory?: string;
        lng?: number;
        lat?: number;
        radius?: number;
        constraints?: Record<string, unknown>;
      };
      if (!title || !category || typeof lng !== 'number' || typeof lat !== 'number') {
        res.status(400).json({ error: 'title, category, lng, and lat are required' });
        return;
      }
      const post = await RequirementPost.create({
        userId: req.user!.id,
        title,
        description: description ?? '',
        photos: photos ?? [],
        category,
        subcategory: subcategory ?? '',
        location: { type: 'Point', coordinates: [lng, lat] },
        radius: radius ?? 5000,
        constraints: constraints ?? {},
      });
      res.status(201).json({ post });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  },
);

router.get('/', async (req, res: Response): Promise<void> => {
  try {
    const {
      category,
      subcategory,
      q,
      lng,
      lat,
      radius,
      sort,
      status,
      limit,
    } = req.query as Record<string, string | undefined>;

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (status) filter.status = status;
    else filter.status = 'open';

    if (q) filter.$text = { $search: q };

    let query;
    const lngNum = lng !== undefined ? Number(lng) : undefined;
    const latNum = lat !== undefined ? Number(lat) : undefined;
    const radiusNum = radius !== undefined ? Number(radius) : 10000;

    if (lngNum !== undefined && latNum !== undefined && !Number.isNaN(lngNum) && !Number.isNaN(latNum)) {
      (filter as Record<string, unknown>).location = {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [lngNum, latNum] },
          $maxDistance: radiusNum,
        },
      };
      query = RequirementPost.find(filter);
    } else {
      query = RequirementPost.find(filter);
      if (sort === 'newest' || !sort) query = query.sort({ createdAt: -1 });
      else if (sort === 'relevance' && q) query = query.sort({ score: { $meta: 'textScore' } });
    }

    const max = Math.min(Number(limit ?? 50), 200);
    const posts = await query
      .limit(max)
      .populate('category', 'name icon')
      .populate('userId', 'name profilePhoto city');
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/:id', async (req, res: Response): Promise<void> => {
  const post = await RequirementPost.findById(req.params.id)
    .populate('category', 'name icon')
    .populate('userId', 'name profilePhoto city bio');
  if (!post) {
    res.status(404).json({ error: 'post not found' });
    return;
  }
  res.json({ post });
});

router.put(
  '/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const post = await RequirementPost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ error: 'post not found' });
      return;
    }
    if (String(post.userId) !== req.user!.id) {
      res.status(403).json({ error: 'not your post' });
      return;
    }
    const allowed = [
      'title',
      'description',
      'photos',
      'subcategory',
      'radius',
      'status',
      'constraints',
    ] as const;
    for (const key of allowed) {
      if (key in req.body) (post as unknown as Record<string, unknown>)[key] =
        (req.body as Record<string, unknown>)[key];
    }
    await post.save();
    res.json({ post });
  },
);

router.put(
  '/:id/accept/:userId',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const post = await RequirementPost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ error: 'post not found' });
      return;
    }
    if (String(post.userId) !== req.user!.id) {
      res.status(403).json({ error: 'not your post' });
      return;
    }
    post.status = 'accepted';
    (post as unknown as { acceptedUserId: string }).acceptedUserId = req.params.userId;
    await post.save();
    res.json({ post });
  },
);

router.put(
  '/:id/fulfill',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const post = await RequirementPost.findById(req.params.id);
    if (!post) {
      res.status(404).json({ error: 'post not found' });
      return;
    }
    if (String(post.userId) !== req.user!.id) {
      res.status(403).json({ error: 'not your post' });
      return;
    }
    post.status = 'fulfilled';
    await post.save();
    res.json({ post });
  },
);

router.delete(
  '/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const post = await RequirementPost.findById(req.params.id);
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
