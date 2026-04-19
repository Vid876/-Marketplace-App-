import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { Types } from 'mongoose';
import { verifyToken } from '../middleware/auth';
import { Chat } from '../models/Chat';

interface AuthedSocket extends Socket {
  data: {
    userId?: string;
    email?: string;
  };
}

export function setupChatSocket(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' },
  });

  io.use((socket: Socket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ??
      (socket.handshake.query?.token as string | undefined);
    if (!token) return next(new Error('missing token'));
    try {
      const decoded = verifyToken(token);
      (socket as AuthedSocket).data.userId = decoded.id;
      (socket as AuthedSocket).data.email = decoded.email;
      next();
    } catch {
      next(new Error('invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const s = socket as AuthedSocket;

    socket.on('join-chat', (chatId: string) => {
      socket.join(`chat:${chatId}`);
    });

    socket.on('leave-chat', (chatId: string) => {
      socket.leave(`chat:${chatId}`);
    });

    socket.on('typing-indicator', ({ chatId, isTyping }: { chatId: string; isTyping: boolean }) => {
      socket.to(`chat:${chatId}`).emit('typing-indicator', {
        userId: s.data.userId,
        isTyping,
      });
    });

    socket.on(
      'send-message',
      async ({ chatId, text }: { chatId: string; text: string }, ack?: (r: unknown) => void) => {
        try {
          if (!s.data.userId || !text?.trim()) return;
          const chat = await Chat.findById(chatId);
          if (!chat) return;
          if (!chat.participants.map(String).includes(s.data.userId)) return;
          const msg = {
            senderId: new Types.ObjectId(s.data.userId),
            text,
            timestamp: new Date(),
            read: false,
          };
          chat.messages.push(msg);
          await chat.save();
          io.to(`chat:${chatId}`).emit('receive-message', {
            chatId,
            message: {
              senderId: String(msg.senderId),
              text: msg.text,
              timestamp: msg.timestamp,
              read: msg.read,
            },
          });
          ack?.({ ok: true });
        } catch (err) {
          ack?.({ ok: false, error: (err as Error).message });
        }
      },
    );
  });

  return io;
}
