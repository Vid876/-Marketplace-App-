import mongoose, { Schema, Document, Model } from 'mongoose';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  password: string;
  profilePhoto?: string;
  bio?: string;
  location?: GeoPoint;
  city?: string;
  district?: string;
  skills: string[];
  phoneVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GeoPointSchema = new Schema<GeoPoint>(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: {
      type: [Number],
      validate: {
        validator: (v: number[]) => v.length === 2,
        message: 'coordinates must be [lng, lat]',
      },
    },
  },
  { _id: false },
);

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, index: true },
    password: { type: String, required: true },
    profilePhoto: { type: String },
    bio: { type: String, default: '' },
    location: { type: GeoPointSchema, default: undefined },
    city: { type: String, default: '' },
    district: { type: String, default: '' },
    skills: { type: [String], default: [] },
    phoneVerified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

UserSchema.index({ location: '2dsphere' });

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ?? mongoose.model<IUser>('User', UserSchema);
