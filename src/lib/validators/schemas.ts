import { z } from "zod";

export const shippingAddressSchema = z.object({
  street: z.string().trim().min(3, "Street address is required").max(160),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State / region is required").max(80),
  postalCode: z.string().trim().min(3, "Postal code is required").max(24),
  country: z.string().trim().min(2, "Country is required").max(80),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().trim().max(30).optional().default(""),
  shippingAddress: shippingAddressSchema.optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens")
    .optional(),
  description: z.string().trim().max(320).optional().default(""),
  image: z.string().trim().min(1).optional().default("/images/products/table-lamp.svg"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().optional().default(true),
});

export const productSpecSchema = z.object({
  label: z.string().trim().min(1, "Spec label is required").max(60),
  value: z.string().trim().min(1, "Spec value is required").max(160),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(140),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens")
    .optional(),
  sku: z.string().trim().min(2, "SKU is required").max(40).toUpperCase(),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000),
  price: z.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z
    .union([z.literal(""), z.null(), z.undefined(), z.coerce.number().positive()])
    .optional()
    .transform((val) => (typeof val === "number" ? val : null)),
  categoryId: z.string().trim().min(1, "Category is required"),
  images: z.array(z.string().trim().min(1)).min(1, "At least one product image is required"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  badge: z.enum(["", "New", "Bestseller", "Limited"]).default(""),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  specs: z.array(productSpecSchema).default([]),
});

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1, "Your cart is empty"),
  shippingAddress: shippingAddressSchema,
  paymentMethod: z.enum(["card_demo", "cod"]),
  notes: z.string().trim().max(500).optional().default(""),
});

export const orderStatusUpdateSchema = z.object({
  status: z
    .enum(["pending", "processing", "shipped", "delivered", "cancelled"])
    .optional(),
  paymentStatus: z.enum(["pending", "paid", "refunded"]).optional(),
});

export const inventoryAdjustSchema = z.object({
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  lowStockThreshold: z.coerce.number().int().min(0).optional(),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(["customer", "admin"]).optional(),
  isActive: z.boolean().optional(),
});

export const reviewCreateSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Title is required").max(120),
  comment: z.string().trim().min(8, "Review comment is too short").max(1000),
});
