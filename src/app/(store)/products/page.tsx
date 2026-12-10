import type { Metadata } from "next";
import { CatalogExplorer } from "@/components/store/CatalogExplorer";
import { DatabaseUnavailableState } from "@/components/store/DatabaseUnavailableState";
import {
  getActiveCategoriesWithCounts,
  queryStoreProducts,
} from "@/lib/services/catalog";
import type { SortOption } from "@/types/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalog",
  description: "Browse all curated products with filtering, search, and sorting.",
};

const VALID_SORTS: ReadonlySet<string> = new Set([
  "featured",
  "price_asc",
  "price_desc",
  "newest",
  "rating",
]);

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const category = typeof params.category === "string" ? params.category : "all";
  const rawSort = typeof params.sort === "string" ? params.sort : "featured";
  const sort: SortOption = VALID_SORTS.has(rawSort)
    ? (rawSort as SortOption)
    : "featured";
  const minPriceStr = typeof params.minPrice === "string" ? params.minPrice : "";
  const maxPriceStr = typeof params.maxPrice === "string" ? params.maxPrice : "";
  const inStock = params.inStock === "true";
  const page = typeof params.page === "string" ? Number(params.page) || 1 : 1;

  let categories: Awaited<ReturnType<typeof getActiveCategoriesWithCounts>> = [];
  let result: Awaited<ReturnType<typeof queryStoreProducts>> = {
    products: [],
    total: 0,
    page: 1,
    totalPages: 1,
  };
  let dbUnavailable = false;

  try {
    [categories, result] = await Promise.all([
      getActiveCategoriesWithCounts(),
      queryStoreProducts({
        q,
        category,
        sort,
        minPrice: minPriceStr ? Number(minPriceStr) : undefined,
        maxPrice: maxPriceStr ? Number(maxPriceStr) : undefined,
        inStock,
        page,
        limit: 12,
      }),
    ]);
  } catch (error) {
    console.error("[ProductsPage] Failed to load catalog:", error);
    dbUnavailable = true;
  }

  if (dbUnavailable) {
    return <DatabaseUnavailableState title="Catalog temporarily unavailable" />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 space-y-[30px]">
      <div className="space-y-3 border-b border-[#374151] pb-6">
        <h1 className="font-display text-[48px] sm:text-[64px] font-black leading-[0.95] text-[#FDFDFD]">
          All Objects
        </h1>
        <p className="max-w-2xl text-[16px] font-light text-[#A1A1AA]">
          Filter by department, stock status, or price range across the studio
          collection.
        </p>
      </div>

      <CatalogExplorer
        initialProducts={result.products}
        initialTotal={result.total}
        initialPage={result.page}
        initialTotalPages={result.totalPages}
        categories={categories}
        initialFilters={{
          q,
          category,
          sort,
          minPrice: minPriceStr,
          maxPrice: maxPriceStr,
          inStock,
        }}
      />
    </div>
  );
}
