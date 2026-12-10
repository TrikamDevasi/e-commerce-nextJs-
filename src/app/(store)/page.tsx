import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { DatabaseUnavailableState } from "@/components/store/DatabaseUnavailableState";
import {
  getActiveCategoriesWithCounts,
  queryStoreProducts,
} from "@/lib/services/catalog";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: Awaited<ReturnType<typeof getActiveCategoriesWithCounts>> = [];
  let featuredResult: Awaited<ReturnType<typeof queryStoreProducts>> = {
    products: [],
    total: 0,
    page: 1,
    totalPages: 1,
  };
  let latestResult: Awaited<ReturnType<typeof queryStoreProducts>> = {
    products: [],
    total: 0,
    page: 1,
    totalPages: 1,
  };
  let dbUnavailable = false;

  try {
    [categories, featuredResult, latestResult] = await Promise.all([
      getActiveCategoriesWithCounts(),
      queryStoreProducts({ featured: true, limit: 4, sort: "featured" }),
      queryStoreProducts({ limit: 8, sort: "newest" }),
    ]);
  } catch (error) {
    console.error("[HomePage] Failed to load catalog:", error);
    dbUnavailable = true;
  }

  if (dbUnavailable) {
    return <DatabaseUnavailableState title="Storefront catalog unavailable" />;
  }

  const spotlight = featuredResult.products[0] ?? latestResult.products[0];

  return (
    <div className="pb-[72px]">
      {/* First Viewport — Stark Editorial Statement & Spotlight */}
      <section className="border-b border-[#374151]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:py-[72px]">
          <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-[30px]">
              <h1 className="font-display text-[clamp(3.25rem,7vw,4.5rem)] font-black leading-[0.95] tracking-tight text-[#FDFDFD]">
                Everyday objects stripped to function.
              </h1>

              <p className="max-w-lg text-[18px] font-light leading-[1.5] text-[#A1A1AA]">
                Architectural workspace hardware, heavy stoneware, lighting, and
                durable carry goods kept in real-time studio inventory.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link href="/products" className="btn-primary">
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/categories/workspace" className="btn-secondary">
                  Explore Workspace
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              {spotlight && (
                <Link
                  href={`/products/${spotlight.slug}`}
                  className="group block rounded-[8px] border border-[#374151] bg-[#212121] p-4 transition-colors hover:border-[#FDFDFD]/50"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]">
                    <Image
                      src={
                        spotlight.images[0] ?? "/images/products/table-lamp.svg"
                      }
                      alt={spotlight.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-contain p-4 transition-opacity group-hover:opacity-90"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[#9E9EFF]">
                        {spotlight.categoryName}
                      </p>
                      <h2 className="mt-0.5 truncate font-sans text-[18px] font-medium text-[#FDFDFD]">
                        {spotlight.name}
                      </h2>
                    </div>
                    <span className="font-mono text-base font-medium text-[#FDFDFD] shrink-0">
                      {formatCurrency(spotlight.price)}
                    </span>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="mx-auto max-w-7xl px-4 pt-[72px] sm:px-8 space-y-[30px]">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#374151] pb-4">
          <h2 className="font-display text-[32px] sm:text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
            Departments
          </h2>
          <Link href="/products" className="btn-tertiary shrink-0">
            All departments
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col rounded-[8px] border border-[#374151] bg-[#212121] p-4 transition-colors hover:border-[#FDFDFD]/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 20vw"
                  className="object-cover transition-opacity group-hover:opacity-90"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-2">
                <h3 className="text-[16px] font-medium text-[#FDFDFD] group-hover:text-[#9E9EFF] transition-colors">
                  {cat.name}
                </h3>
                <span className="font-mono text-xs text-[#A1A1AA]">
                  {cat.productCount ?? 0}
                </span>
              </div>
              <p className="mt-1.5 text-[14.688px] font-light leading-[1.45] text-[#A1A1AA] line-clamp-2">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Objects */}
      <section className="mx-auto max-w-7xl px-4 pt-[72px] sm:px-8 space-y-[30px]">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#374151] pb-4">
          <h2 className="font-display text-[32px] sm:text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
            Featured Objects
          </h2>
          <Link href="/products?sort=featured" className="btn-tertiary shrink-0">
            View featured
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
          {featuredResult.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Recent Arrivals */}
      <section className="mx-auto max-w-7xl px-4 pt-[72px] sm:px-8 space-y-[30px]">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#374151] pb-4">
          <h2 className="font-display text-[32px] sm:text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
            Recent Arrivals
          </h2>
          <Link href="/products" className="btn-tertiary shrink-0">
            Full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
          {latestResult.products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Minimal Studio Close */}
      <section className="mx-auto max-w-7xl px-4 pt-[72px] sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[8px] border border-[#374151] bg-[#212121] p-6 sm:p-10 md:flex-row md:items-end">
          <div className="max-w-xl space-y-3">
            <h2 className="font-display text-[32px] sm:text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
              Track every order from studio dispatch to delivery.
            </h2>
            <p className="text-[16px] font-light text-[#A1A1AA]">
              Save objects to your wishlist, store your default shipping
              address, and review order status at any time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/products" className="btn-primary">
              Browse All Objects
            </Link>
            <Link href="/register" className="btn-secondary">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
