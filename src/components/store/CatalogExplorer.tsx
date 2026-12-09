"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import type { CategoryDTO, ProductDTO, SortOption } from "@/types/store";

interface CatalogExplorerProps {
  initialProducts: ProductDTO[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
  categories: CategoryDTO[];
  initialFilters: {
    q: string;
    category: string;
    sort: SortOption;
    minPrice: string;
    maxPrice: string;
    inStock: boolean;
  };
  lockedCategorySlug?: string;
}

export function CatalogExplorer({
  initialProducts,
  initialTotal,
  initialPage,
  initialTotalPages,
  categories,
  initialFilters,
  lockedCategorySlug,
}: CatalogExplorerProps) {
  const router = useRouter();
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [q, setQ] = useState(initialFilters.q);
  const [category, setCategory] = useState(
    lockedCategorySlug ?? initialFilters.category
  );
  const [sort, setSort] = useState<SortOption>(initialFilters.sort);
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice);
  const [inStock, setInStock] = useState(initialFilters.inStock);

  useEffect(() => {
    setProducts(initialProducts);
    setTotal(initialTotal);
    setPage(initialPage);
    setTotalPages(initialTotalPages);
  }, [initialProducts, initialTotal, initialPage, initialTotalPages]);

  async function applyFilters(overrides?: {
    q?: string;
    category?: string;
    sort?: SortOption;
    minPrice?: string;
    maxPrice?: string;
    inStock?: boolean;
    page?: number;
  }) {
    const nextQ = overrides?.q ?? q;
    const nextCat = lockedCategorySlug ?? overrides?.category ?? category;
    const nextSort = overrides?.sort ?? sort;
    const nextMin = overrides?.minPrice ?? minPrice;
    const nextMax = overrides?.maxPrice ?? maxPrice;
    const nextInStock = overrides?.inStock ?? inStock;
    const nextPage = overrides?.page ?? 1;

    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextCat && nextCat !== "all") params.set("category", nextCat);
    if (nextSort !== "featured") params.set("sort", nextSort);
    if (nextMin.trim()) params.set("minPrice", nextMin.trim());
    if (nextMax.trim()) params.set("maxPrice", nextMax.trim());
    if (nextInStock) params.set("inStock", "true");
    if (nextPage > 1) params.set("page", String(nextPage));

    try {
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Unable to fetch products");
      }
      const data = (await res.json()) as {
        products: ProductDTO[];
        total: number;
        page: number;
        totalPages: number;
      };
      setProducts(data.products);
      setTotal(data.total);
      setPage(data.page);
      setTotalPages(data.totalPages);

      const urlParams = new URLSearchParams(params);
      if (lockedCategorySlug) urlParams.delete("category");
      const basePath = lockedCategorySlug
        ? `/categories/${lockedCategorySlug}`
        : "/products";
      const qs = urlParams.toString();
      router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    } catch {
      setError("Could not refresh catalog results. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setQ("");
    if (!lockedCategorySlug) setCategory("all");
    setSort("featured");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    void applyFilters({
      q: "",
      category: lockedCategorySlug ?? "all",
      sort: "featured",
      minPrice: "",
      maxPrice: "",
      inStock: false,
      page: 1,
    });
  }

  const hasActiveFilters =
    Boolean(q.trim()) ||
    (!lockedCategorySlug && category !== "all" && category !== "") ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    inStock ||
    sort !== "featured";

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void applyFilters({ page: 1 });
            }}
            className="relative flex-1"
          >
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title, material, category, or SKU..."
              aria-label="Search products"
              className="w-full rounded-lg border border-stone-300 bg-stone-50/60 py-2.5 pl-10 pr-20 text-sm text-stone-950 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs text-stone-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Sort</span>
            </div>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                const next = e.target.value as SortOption;
                setSort(next);
                void applyFilters({ sort: next, page: 1 });
              }}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3.5">
          {!lockedCategorySlug && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  void applyFilters({ category: "all", page: 1 });
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  category === "all" || !category
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.slug);
                    void applyFilters({ category: cat.slug, page: 1 });
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    category === cat.slug
                      ? "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min $"
                aria-label="Minimum price"
                className="w-20 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
              />
              <span className="text-stone-400">-</span>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max $"
                aria-label="Maximum price"
                className="w-20 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void applyFilters({ page: 1 })}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
              >
                Apply
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setInStock(checked);
                  void applyFilters({ inStock: checked, page: 1 });
                }}
                className="h-4 w-4 rounded border-stone-300 accent-stone-900"
              />
              In stock only
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Showing <strong className="text-stone-900">{products.length}</strong> of{" "}
          <strong className="text-stone-900">{total}</strong> objects
        </span>
        {loading && <span className="text-amber-800 font-medium">Updating...</span>}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {products.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white px-6 py-16 text-center">
          <p className="font-display text-lg font-medium text-stone-900">
            No matching products found
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Try clearing your search or broadening your price and stock filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => void applyFilters({ page: page - 1 })}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="px-2 text-xs text-stone-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => void applyFilters({ page: page + 1 })}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
