"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Plus, Star } from "lucide-react";
import { useStore } from "@/components/store/StoreProviders";
import { formatCurrency, getStockStatus } from "@/lib/format";
import type { ProductDTO } from "@/types/store";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, isWishlisted, toggleWishlist, hydrated } = useStore();
  const wishlisted = hydrated && isWishlisted(product.id);
  const stockStatus = getStockStatus(product.stock, product.lowStockThreshold);
  const primaryImage = product.images[0] ?? "/images/products/table-lamp.svg";

  return (
    <article className="group flex flex-col rounded-[8px] border border-[#374151] bg-[#212121] p-4 transition-colors duration-150 hover:border-[#FDFDFD]/50">
      <div className="relative aspect-square overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full focus:outline-none"
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-opacity duration-150 group-hover:opacity-90"
          />
        </Link>

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="rounded-[4px] border border-[#374151] bg-[#212121] px-2 py-0.5 text-xs font-normal text-[#FDFDFD]">
              {product.badge}
            </span>
          )}
          {stockStatus === "out_of_stock" && (
            <span className="rounded-[4px] border border-[#FF6B6B]/60 bg-[#212121] px-2 py-0.5 text-xs font-normal text-[#FF6B6B]">
              Sold out
            </span>
          )}
          {stockStatus === "low_stock" && (
            <span className="rounded-[4px] border border-[#9E9EFF]/50 bg-[#212121] px-2 py-0.5 text-xs font-normal text-[#9E9EFF]">
              {product.stock} left
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-[4px] border transition-colors cursor-pointer ${
            wishlisted
              ? "border-[#9E9EFF] bg-[#9E9EFF] text-[#212121]"
              : "border-[#374151] bg-[#212121] text-[#FDFDFD] hover:border-[#FDFDFD]"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA]">
          <Link
            href={`/categories/${product.categorySlug}`}
            className="hover:text-[#9E9EFF] transition-colors truncate"
          >
            {product.categoryName}
          </Link>
          {product.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 shrink-0 text-[#FDFDFD]">
              <Star className="h-3 w-3 fill-[#9E9EFF] text-[#9E9EFF]" />
              <span className="font-mono text-xs">
                {product.ratingAverage.toFixed(1)}
              </span>
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 text-[16px] font-normal leading-snug text-[#FDFDFD] hover:text-[#9E9EFF] line-clamp-2 transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-medium text-[#FDFDFD]">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="font-mono text-xs text-[#A1A1AA] line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={stockStatus === "out_of_stock"}
            onClick={() =>
              addItem({
                productId: product.id,
                name: product.name,
                slug: product.slug,
                sku: product.sku,
                image: primaryImage,
                price: product.price,
                stock: product.stock,
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-none bg-[#FDFDFD] px-3 text-[14.688px] font-normal text-[#212121] hover:bg-[#9E9EFF] disabled:bg-[#374151] disabled:text-[#A1A1AA] disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            {stockStatus === "out_of_stock" ? "Sold out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
