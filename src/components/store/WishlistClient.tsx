"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { useStore } from "@/components/store/StoreProviders";
import type { ProductDTO } from "@/types/store";

interface WishlistClientProps {
  initialProducts: ProductDTO[];
  isAuthenticated: boolean;
}

export function WishlistClient({
  initialProducts,
  isAuthenticated,
}: WishlistClientProps) {
  const { wishlistIds, hydrated } = useStore();
  const [guestCatalog, setGuestCatalog] = useState<ProductDTO[] | null>(null);

  useEffect(() => {
    if (isAuthenticated || !hydrated || wishlistIds.length === 0) return;
    if (guestCatalog !== null) return;

    let cancelled = false;
    fetch("/api/products?limit=48")
      .then((res) => res.json())
      .then((data: { products?: ProductDTO[] }) => {
        if (!cancelled) {
          setGuestCatalog(data.products ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) setGuestCatalog([]);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, hydrated, wishlistIds.length, guestCatalog]);

  const products = useMemo(() => {
    if (isAuthenticated) {
      return initialProducts.filter((p) => wishlistIds.includes(p.id));
    }
    if (!guestCatalog) return [];
    return guestCatalog.filter((p) => wishlistIds.includes(p.id));
  }, [isAuthenticated, initialProducts, guestCatalog, wishlistIds]);

  const isLoadingGuest =
    !isAuthenticated &&
    hydrated &&
    wishlistIds.length > 0 &&
    guestCatalog === null;

  if (!hydrated || isLoadingGuest) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-80 rounded-xl border border-stone-200 bg-white animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
          <Heart className="h-6 w-6" />
        </div>
        <h2 className="font-display text-xl font-medium text-stone-950">
          No saved objects yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-500">
          Tap the heart icon on any product card to save pieces for later.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
