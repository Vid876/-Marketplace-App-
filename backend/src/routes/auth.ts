import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { signToken, requireAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// In-memory OTP store for dev-mode phone verification. Replace with Twilio/Firebase in prod.
const devOtpStore = new Map<string, string>();

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
    };
    if (!name || !email || !password) {
      res.status(400).json({ error: 'name, email, and password are required' });
      return;
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409).json({ error: 'email already registered' });
      return;
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password: hashed,
    });
    const token = signToken({ id: String(user._id), email: user.email });
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePhoto: user.profilePhoto,
        city: user.city,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'email and password are required' });
      return;
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ error: 'invalid credentials' });
      return;
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      res.status(401).json({ error: 'invalid credentials' });
      return;
    }
    const token = signToken({ id: String(user._id), email: user.email });
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePhoto: user.profilePhoto,
        city: user.city,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * Dev-mode phone verification. Production should plug in Twilio Verify or Firebase Auth.
 * POST /verify-phone { phone } -> returns { otp } (dev only)
 * POST /verify-phone { phone, otp } -> marks phone verified
 */
router.post('/verify-phone', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, otp } = req.body as { phone?: string; otp?: string };
    if (!phone) {
      res.status(400).json({ error: 'phone is required' });
      return;
    }
    if (!otp) {
      const generated = String(Math.floor(100000 + Math.random() * 900000));
      devOtpStore.set(phone, generated);
      res.json({ sent: true, devOtp: generated });
      return;
    }
    const expected = devOtpStore.get(phone);
    if (!expected || expected !== otp) {
      res.status(400).json({ error: 'invalid otp' });
      return;
    }
    devOtpStore.delete(phone);
    await User.updateOne({ phone }, { $set: { phoneVerified: true } });
    res.json({ verified: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get(
  '/me',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const user = await User.findById(req.user!.id).select('-password');
    if (!user) {
      res.status(404).json({ error: 'user not found' });
      return;
    }
    res.json({ user });
  },
);

export default router;
