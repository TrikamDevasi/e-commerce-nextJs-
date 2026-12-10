import type { SortOrder } from "mongoose";
import { connectDB } from "@/lib/db";
import { ensureCatalogSeeded } from "@/lib/seed";
import { CategoryModel, type ICategory } from "@/models/Category";
import { ProductModel, type IProduct } from "@/models/Product";
import { ReviewModel } from "@/models/Review";
import type {
  CategoryDTO,
  ProductDTO,
  ReviewDTO,
  SortOption,
} from "@/types/store";

export function serializeCategory(
  cat: Pick<
    ICategory,
    "_id" | "name" | "slug" | "description" | "image" | "displayOrder" | "isActive"
  >,
  productCount?: number
): CategoryDTO {
  return {
    id: cat._id.toString(),
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    image: cat.image,
    displayOrder: cat.displayOrder,
    isActive: cat.isActive,
    ...(typeof productCount === "number" ? { productCount } : {}),
  };
}

export function serializeProduct(prod: IProduct): ProductDTO {
  return {
    id: prod._id.toString(),
    name: prod.name,
    slug: prod.slug,
    sku: prod.sku,
    description: prod.description,
    price: prod.price,
    compareAtPrice: prod.compareAtPrice ?? null,
    categoryId: prod.category ? prod.category.toString() : "",
    categorySlug: prod.categorySlug,
    categoryName: prod.categoryName,
    images: Array.isArray(prod.images) ? prod.images : [],
    stock: prod.stock ?? 0,
    lowStockThreshold: prod.lowStockThreshold ?? 5,
    badge: prod.badge ?? "",
    ratingAverage: prod.ratingAverage ?? 0,
    reviewCount: prod.reviewCount ?? 0,
    isFeatured: Boolean(prod.isFeatured),
    isActive: prod.isActive ?? true,
    specs: prod.specs ?? [],
  };
}

export interface ProductQueryParams {
  q?: string;
  category?: string;
  sort?: SortOption;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export async function getActiveCategoriesWithCounts(): Promise<CategoryDTO[]> {
  await connectDB();
  await ensureCatalogSeeded();

  const [categories, counts] = await Promise.all([
    CategoryModel.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
    ProductModel.aggregate<{ _id: string; count: number }>([
      { $match: { isActive: true } },
      { $group: { _id: "$categorySlug", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [c._id, c.count]));
  return categories.map((cat) =>
    serializeCategory(cat, countMap.get(cat.slug) ?? 0)
  );
}

export async function queryStoreProducts(params: ProductQueryParams = {}) {
  await connectDB();
  await ensureCatalogSeeded();

  const {
    q = "",
    category = "",
    sort = "featured",
    minPrice,
    maxPrice,
    inStock = false,
    featured,
    page = 1,
    limit = 12,
  } = params;

  const filter: Record<string, unknown> = { isActive: true };

  if (category && category !== "all") {
    filter.categorySlug = category.toLowerCase();
  }

  if (typeof featured === "boolean") {
    filter.isFeatured = featured;
  }

  if (inStock) {
    filter.stock = { $gt: 0 };
  }

  if (typeof minPrice === "number" || typeof maxPrice === "number") {
    const priceRange: Record<string, number> = {};
    if (typeof minPrice === "number" && !Number.isNaN(minPrice)) {
      priceRange.$gte = minPrice;
    }
    if (typeof maxPrice === "number" && !Number.isNaN(maxPrice)) {
      priceRange.$lte = maxPrice;
    }
    if (Object.keys(priceRange).length > 0) {
      filter.price = priceRange;
    }
  }

  if (q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { categoryName: regex },
      { sku: regex },
    ];
  }

  const sortMap: Record<SortOption, Record<string, SortOrder>> = {
    featured: { isFeatured: -1, ratingAverage: -1, createdAt: -1 },
    price_asc: { price: 1, name: 1 },
    price_desc: { price: -1, name: 1 },
    newest: { createdAt: -1 },
    rating: { ratingAverage: -1, reviewCount: -1 },
  };

  const safeLimit = Math.min(Math.max(limit, 1), 48);
  const safePage = Math.max(page, 1);
  const skip = (safePage - 1) * safeLimit;

  const [products, total] = await Promise.all([
    ProductModel.find(filter)
      .sort(sortMap[sort] ?? sortMap.featured)
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    ProductModel.countDocuments(filter),
  ]);

  return {
    products: products.map((p) => serializeProduct(p as IProduct)),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getProductBySlugWithReviews(slug: string): Promise<{
  product: ProductDTO | null;
  reviews: ReviewDTO[];
  related: ProductDTO[];
}> {
  await connectDB();
  await ensureCatalogSeeded();

  const product = await ProductModel.findOne({ slug, isActive: true }).lean();
  if (!product) {
    return { product: null, reviews: [], related: [] };
  }

  const [reviews, related] = await Promise.all([
    ReviewModel.find({ product: product._id }).sort({ createdAt: -1 }).lean(),
    ProductModel.find({
      isActive: true,
      categorySlug: product.categorySlug,
      _id: { $ne: product._id },
    })
      .limit(4)
      .lean(),
  ]);

  return {
    product: serializeProduct(product as IProduct),
    reviews: reviews.map((r) => ({
      id: r._id.toString(),
      userName: r.userName,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
    })),
    related: related.map((p) => serializeProduct(p as IProduct)),
  };
}
