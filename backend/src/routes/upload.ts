import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

const cloudinaryConfigured = Boolean(
  env.cloudinaryUrl ||
    (env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret),
);
if (cloudinaryConfigured) {
  if (env.cloudinaryUrl) {
    // Cloudinary SDK reads CLOUDINARY_URL automatically; calling config() is still fine.
    cloudinary.config({});
  } else {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
    });
  }
}

router.post(
  '/',
  requireAuth,
  upload.single('file'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'file is required' });
        return;
      }
      if (cloudinaryConfigured) {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'hyperlocal',
        });
        fs.unlink(req.file.path, () => undefined);
        res.json({ url: result.secure_url });
        return;
      }
      const publicUrl = `/uploads/${path.basename(req.file.path)}`;
      res.json({ url: publicUrl });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  },
);

export default router;
