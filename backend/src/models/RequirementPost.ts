import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type RequirementStatus = 'open' | 'accepted' | 'fulfilled' | 'closed';

export interface IRequirementPost extends Document {
  userId: Types.ObjectId;
  title: string;
  description: string;
  photos: string[];
  category: Types.ObjectId;
  subcategory?: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  radius: number;
  status: RequirementStatus;
  constraints: Record<string, unknown>;
  acceptedUserId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const RequirementPostSchema = new Schema<IRequirementPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    photos: { type: [String], default: [] },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: String, default: '' },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (v: number[]) => v.length === 2,
          message: 'coordinates must be [lng, lat]',
        },
      },
    },
    radius: { type: Number, default: 5000 },
    status: {
      type: String,
      enum: ['open', 'accepted', 'fulfilled', 'closed'],
      default: 'open',
      index: true,
    },
    constraints: { type: Schema.Types.Mixed, default: {} },
    acceptedUserId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

RequirementPostSchema.index({ location: '2dsphere' });
RequirementPostSchema.index({ title: 'text', description: 'text' });

export const RequirementPost: Model<IRequirementPost> =
  (mongoose.models.RequirementPost as Model<IRequirementPost>) ??
  mongoose.model<IRequirementPost>('RequirementPost', RequirementPostSchema);
