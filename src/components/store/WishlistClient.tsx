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
      <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-80 rounded-[8px] border border-[#374151] bg-[#212121]"
          />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="ds-card px-6 py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#374151] text-[#A1A1AA]">
          <Heart className="h-5 w-5" />
        </div>
        <h2 className="font-display text-3xl font-black text-[#FDFDFD]">
          No saved objects yet
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm font-light text-[#A1A1AA]">
          Use the heart icon on any product card to save pieces for later.
        </p>
        <Link href="/products" className="btn-primary mt-6">
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
