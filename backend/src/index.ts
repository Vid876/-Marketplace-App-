import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

import { env } from './config/env';
import { connectDB } from './config/db';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import categoryRoutes from './routes/categories';
import requirementRoutes from './routes/requirements';
import chatRoutes from './routes/chats';
import socialRoutes from './routes/social';
import uploadRoutes from './routes/upload';
import { setupChatSocket } from './socket/chat';

export function createApp(): express.Express {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '5mb' }));
  app.use(morgan('dev'));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', limiter);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'hyperlocal-marketplace', time: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/requirements', requirementRoutes);
  app.use('/api/chats', chatRoutes);
  app.use('/api/social', socialRoutes);
  app.use('/api/upload', uploadRoutes);

  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    // eslint-disable-next-line no-console
    console.error('[unhandled]', err);
    res.status(500).json({ error: err.message ?? 'internal error' });
  });

  return app;
}

async function start(): Promise<void> {
  try {
    await connectDB(env.mongoUri);
    // eslint-disable-next-line no-console
    console.log('[mongo] connected');
    const app = createApp();
    const server = http.createServer(app);
    setupChatSocket(server);
    server.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`[api] listening on :${env.port}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[fatal]', err);
    process.exit(1);
  }
}

if (require.main === module) {
  void start();
}
