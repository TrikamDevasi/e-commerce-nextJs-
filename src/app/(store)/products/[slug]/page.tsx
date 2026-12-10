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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-12">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500"
      >
        <Link href="/" className="hover:text-stone-900">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-stone-900">
          Catalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${product.categorySlug}`}
          className="hover:text-stone-900"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-stone-900 truncate max-w-xs">
          {product.name}
        </span>
      </nav>

      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        isAuthenticated={Boolean(user)}
      />

      {related.length > 0 && (
        <section className="border-t border-stone-200 pt-12 space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
                More from {product.categoryName}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-stone-950">
                Related Objects
              </h2>
            </div>
            <Link
              href={`/categories/${product.categorySlug}`}
              className="text-sm font-medium text-stone-700 hover:text-stone-950"
            >
              View department
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
