"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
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
    <article className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-colors duration-200 hover:border-stone-300">
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full focus:outline-none"
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-opacity duration-200 group-hover:opacity-95"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="rounded-md bg-stone-900/90 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
              {product.badge}
            </span>
          )}
          {stockStatus === "out_of_stock" && (
            <span className="rounded-md bg-rose-700 px-2.5 py-1 text-[11px] font-medium text-white">
              Sold out
            </span>
          )}
          {stockStatus === "low_stock" && (
            <span className="rounded-md bg-amber-100 px-2.5 py-1 text-[11px] font-medium text-amber-900 border border-amber-200">
              Only {product.stock} left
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
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
            wishlisted
              ? "border-amber-700 bg-amber-700 text-white"
              : "border-stone-200 bg-white/95 text-stone-700 hover:border-stone-400 hover:text-stone-950"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
          <Link
            href={`/categories/${product.categorySlug}`}
            className="hover:text-stone-900 transition-colors truncate"
          >
            {product.categoryName}
          </Link>
          {product.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 shrink-0 text-stone-700">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span className="font-medium">{product.ratingAverage.toFixed(1)}</span>
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 font-display text-base font-medium leading-snug text-stone-950 hover:text-amber-800 line-clamp-2 transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-semibold text-stone-950">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-stone-400 line-through">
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {stockStatus === "out_of_stock" ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
