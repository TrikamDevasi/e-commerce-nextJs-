import mongoose, { Model, Schema, Types } from "mongoose";

export interface ProductSpec {
  label: string;
  value: string;
}

export interface IProduct {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  category: Types.ObjectId;
  categorySlug: string;
  categoryName: string;
  images: string[];
  stock: number;
  lowStockThreshold: number;
  badge: "" | "New" | "Bestseller" | "Limited";
  ratingAverage: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
  specs: ProductSpec[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductSpecSchema = new Schema<ProductSpec>(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null, min: 0 },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    categorySlug: { type: String, required: true, lowercase: true, trim: true },
    categoryName: { type: String, required: true, trim: true },
    images: {
      type: [String],
      default: [],
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    badge: {
      type: String,
      enum: ["", "New", "Bestseller", "Limited"],
      default: "",
    },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    specs: { type: [ProductSpecSchema], default: [] },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", description: "text", sku: "text" });
ProductSchema.index({ categorySlug: 1, isActive: 1 });

export const ProductModel: Model<IProduct> =
  mongoose.models.Product ??
  mongoose.model<IProduct>("Product", ProductSchema);
