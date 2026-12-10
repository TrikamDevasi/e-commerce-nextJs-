import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { DatabaseUnavailableState } from "@/components/store/DatabaseUnavailableState";
import { getCurrentUser } from "@/lib/auth";
import { getProductBySlugWithReviews } from "@/lib/services/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const { product } = await getProductBySlugWithReviews(slug);
    if (!product) {
      return { title: "Product Not Found" };
    }
    return {
      title: product.name,
      description: product.description.slice(0, 155),
    };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: Awaited<ReturnType<typeof getProductBySlugWithReviews>>;
  let user: Awaited<ReturnType<typeof getCurrentUser>> = null;
  try {
    [data, user] = await Promise.all([
      getProductBySlugWithReviews(slug),
      getCurrentUser(),
    ]);
  } catch (error) {
    console.error("[ProductDetailPage] Failed to load product:", error);
    return <DatabaseUnavailableState title="Product details unavailable" />;
  }

  const { product, reviews, related } = data;

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 space-y-[50px]">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#A1A1AA]"
      >
        <Link href="/" className="hover:text-[#FDFDFD]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-[#FDFDFD]">
          Catalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${product.categorySlug}`}
          className="hover:text-[#FDFDFD]"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[#FDFDFD] truncate max-w-xs">{product.name}</span>
      </nav>

      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        isAuthenticated={Boolean(user)}
      />

      {related.length > 0 && (
        <section className="border-t border-[#374151] pt-[50px] space-y-[30px]">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-[32px] font-black text-[#FDFDFD]">
              Related Objects
            </h2>
            <Link
              href={`/categories/${product.categorySlug}`}
              className="btn-tertiary text-sm"
            >
              View department
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
