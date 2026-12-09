export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  displayOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductSpecDTO {
  label: string;
  value: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  categoryId: string;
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
  specs: ProductSpecDTO[];
}

export interface ReviewDTO {
  id: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
}

export type SortOption = "featured" | "price_asc" | "price_desc" | "newest" | "rating";
