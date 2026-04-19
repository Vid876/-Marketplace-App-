import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IMessage {
  senderId: Types.ObjectId;
  text: string;
  timestamp: Date;
  read: boolean;
}

export interface IChat extends Document {
  participants: Types.ObjectId[];
  requirementPostId?: Types.ObjectId;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    timestamp: { type: Date, default: () => new Date() },
    read: { type: Boolean, default: false },
  },
  { _id: true },
);

const ChatSchema = new Schema<IChat>(
  {
    participants: {
      type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      validate: {
        validator: (v: Types.ObjectId[]) => v.length === 2,
        message: 'a chat must have exactly 2 participants',
      },
      index: true,
    },
    requirementPostId: { type: Schema.Types.ObjectId, ref: 'RequirementPost' },
    messages: { type: [MessageSchema], default: [] },
  },
  { timestamps: true },
);

export const Chat: Model<IChat> =
  (mongoose.models.Chat as Model<IChat>) ?? mongoose.model<IChat>('Chat', ChatSchema);
