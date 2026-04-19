import { Router, Response } from 'express';
import { Category } from '../models/Category';

const router = Router();

router.get('/', async (_req, res: Response): Promise<void> => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ categories });
});

export default router;
