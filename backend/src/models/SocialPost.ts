import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type SocialPostVisibility = 'public' | 'private';

export interface ISocialComment {
  userId: Types.ObjectId;
  text: string;
  timestamp: Date;
}

export interface ISocialPost extends Document {
  userId: Types.ObjectId;
  content: string;
  photos: string[];
  visibility: SocialPostVisibility;
  likes: Types.ObjectId[];
  comments: ISocialComment[];
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  createdAt: Date;
  updatedAt: Date;
}

const SocialCommentSchema = new Schema<ISocialComment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    timestamp: { type: Date, default: () => new Date() },
  },
  { _id: true },
);

const SocialPostSchema = new Schema<ISocialPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, default: '' },
    photos: { type: [String], default: [] },
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    likes: { type: [{ type: Schema.Types.ObjectId, ref: 'User' }], default: [] },
    comments: { type: [SocialCommentSchema], default: [] },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        validate: {
          validator: (v: number[]) => !v || v.length === 2,
          message: 'coordinates must be [lng, lat]',
        },
      },
    },
  },
  { timestamps: true },
);

SocialPostSchema.index({ location: '2dsphere' });

export const SocialPost: Model<ISocialPost> =
  (mongoose.models.SocialPost as Model<ISocialPost>) ??
  mongoose.model<ISocialPost>('SocialPost', SocialPostSchema);
