import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISubcategory {
  name: string;
  icon?: string;
}

export interface ICategory extends Document {
  name: string;
  icon?: string;
  subcategories: ISubcategory[];
  createdAt: Date;
  updatedAt: Date;
}

const SubcategorySchema = new Schema<ISubcategory>(
  {
    name: { type: String, required: true },
    icon: { type: String },
  },
  { _id: false },
);

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true },
    icon: { type: String },
    subcategories: { type: [SubcategorySchema], default: [] },
  },
  { timestamps: true },
);

export const Category: Model<ICategory> =
  (mongoose.models.Category as Model<ICategory>) ??
  mongoose.model<ICategory>('Category', CategorySchema);
