"use client";

import { useState } from "react";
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
    <div className="space-y-[30px]">
      <div className="ds-card space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void applyFilters({ page: 1 });
            }}
            className="relative flex-1 flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by title, material, category, or SKU..."
                aria-label="Search products"
                className="ds-input pl-10"
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>

          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-[#A1A1AA]" />
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                const next = e.target.value as SortOption;
                setSort(next);
                void applyFilters({ sort: next, page: 1 });
              }}
              className="ds-input w-auto cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#374151] pt-4">
          {!lockedCategorySlug && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  void applyFilters({ category: "all", page: 1 });
                }}
                className={`rounded-[4px] border px-3 py-1.5 text-xs font-normal transition-colors cursor-pointer ${
                  category === "all" || !category
                    ? "border-[#FDFDFD] bg-[#FDFDFD] text-[#212121]"
                    : "border-[#374151] bg-transparent text-[#A1A1AA] hover:border-[#FDFDFD] hover:text-[#FDFDFD]"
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
                  className={`rounded-[4px] border px-3 py-1.5 text-xs font-normal transition-colors cursor-pointer ${
                    category === cat.slug
                      ? "border-[#FDFDFD] bg-[#FDFDFD] text-[#212121]"
                      : "border-[#374151] bg-transparent text-[#A1A1AA] hover:border-[#FDFDFD] hover:text-[#FDFDFD]"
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
                className="ds-input w-24 px-3 text-xs"
              />
              <span className="text-[#A1A1AA]">-</span>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max $"
                aria-label="Maximum price"
                className="ds-input w-24 px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => void applyFilters({ page: 1 })}
                className="btn-secondary min-w-0 px-3 text-xs"
              >
                Apply
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#FDFDFD] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setInStock(checked);
                  void applyFilters({ inStock: checked, page: 1 });
                }}
                className="h-4 w-4 accent-[#9E9EFF]"
              />
              In stock only
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs text-[#9E9EFF] hover:underline cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
        <span>
          Showing <strong className="font-medium text-[#FDFDFD]">{products.length}</strong>{" "}
          of <strong className="font-medium text-[#FDFDFD]">{total}</strong> objects
        </span>
        {loading && <span className="text-[#9E9EFF]">Updating...</span>}
      </div>

      {error && (
        <div className="rounded-[8px] border border-[#FF6B6B] bg-[#212121] p-4 text-sm text-[#FF6B6B]">
          {error}
        </div>
      )}

      {products.length === 0 ? (
        <div className="ds-card px-6 py-16 text-center">
          <p className="text-lg font-medium text-[#FDFDFD]">
            No matching products found
          </p>
          <p className="mt-1 text-sm font-light text-[#A1A1AA]">
            Try clearing your search or broadening your price and stock filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="btn-primary mt-5"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => void applyFilters({ page: page - 1 })}
            className="btn-secondary min-w-0 px-4 text-xs"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-[#A1A1AA]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => void applyFilters({ page: page + 1 })}
            className="btn-secondary min-w-0 px-4 text-xs"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
