import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { CatalogExplorer } from "@/components/store/CatalogExplorer";
import { DatabaseUnavailableState } from "@/components/store/DatabaseUnavailableState";
import {
  getActiveCategoriesWithCounts,
  queryStoreProducts,
} from "@/lib/services/catalog";
import type { SortOption } from "@/types/store";

export const dynamic = "force-dynamic";

const VALID_SORTS: ReadonlySet<string> = new Set([
  "featured",
  "price_asc",
  "price_desc",
  "newest",
  "rating",
]);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const categories = await getActiveCategoriesWithCounts();
    const cat = categories.find((c) => c.slug === slug);
    if (!cat) return { title: "Category Not Found" };
    return {
      title: cat.name,
      description: cat.description,
    };
  } catch {
    return { title: "Category" };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  let categories: Awaited<ReturnType<typeof getActiveCategoriesWithCounts>> = [];
  try {
    categories = await getActiveCategoriesWithCounts();
  } catch (error) {
    console.error("[CategoryPage] Failed to load categories:", error);
    return <DatabaseUnavailableState title="Department unavailable" />;
  }

  const activeCategory = categories.find((c) => c.slug === slug);
  if (!activeCategory) {
    notFound();
  }

  const q = typeof sp.q === "string" ? sp.q : "";
  const rawSort = typeof sp.sort === "string" ? sp.sort : "featured";
  const sort: SortOption = VALID_SORTS.has(rawSort)
    ? (rawSort as SortOption)
    : "featured";
  const minPriceStr = typeof sp.minPrice === "string" ? sp.minPrice : "";
  const maxPriceStr = typeof sp.maxPrice === "string" ? sp.maxPrice : "";
  const inStock = sp.inStock === "true";
  const page = typeof sp.page === "string" ? Number(sp.page) || 1 : 1;

  let result: Awaited<ReturnType<typeof queryStoreProducts>>;
  try {
    result = await queryStoreProducts({
      q,
      category: slug,
      sort,
      minPrice: minPriceStr ? Number(minPriceStr) : undefined,
      maxPrice: maxPriceStr ? Number(maxPriceStr) : undefined,
      inStock,
      page,
      limit: 12,
    });
  } catch (error) {
    console.error("[CategoryPage] Failed to query products:", error);
    return <DatabaseUnavailableState title="Department products unavailable" />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-stone-500"
      >
        <Link href="/" className="hover:text-stone-900">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-stone-900">
          Catalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-stone-900">{activeCategory.name}</span>
      </nav>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Department
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">
          {activeCategory.name}
        </h1>
        <p className="max-w-2xl text-sm text-stone-600 sm:text-base">
          {activeCategory.description}
        </p>
      </div>

      <CatalogExplorer
        initialProducts={result.products}
        initialTotal={result.total}
        initialPage={result.page}
        initialTotalPages={result.totalPages}
        categories={categories}
        lockedCategorySlug={slug}
        initialFilters={{
          q,
          category: slug,
          sort,
          minPrice: minPriceStr,
          maxPrice: maxPriceStr,
          inStock,
        }}
      />
    </div>
  );
}
