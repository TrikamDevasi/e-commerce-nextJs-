import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Layers, Shield, Truck } from "lucide-react";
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
    <div className="space-y-20 pb-20">
      {/* Editorial Hero */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-700" />
              Autumn / Winter Studio Release
            </div>

            <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Thoughtful everyday objects, crafted to last.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Architectural deskware, precision coffee vessels, and tactile home
              essentials selected for quiet utility and honest materials.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories/workspace"
                className="inline-flex items-center rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-900 hover:bg-stone-50 transition-colors"
              >
                Explore Workspace
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-stone-200 pt-6">
              <div>
                <p className="font-display text-xl font-semibold text-stone-950">
                  {categories.length}
                </p>
                <p className="text-xs text-stone-500">Curated departments</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-stone-950">
                  $150+
                </p>
                <p className="text-xs text-stone-500">Free standard shipping</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-stone-950">
                  2-Year
                </p>
                <p className="text-xs text-stone-500">Craftsmanship guarantee</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {spotlight && (
              <Link
                href={`/products/${spotlight.slug}`}
                className="group block overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 p-5 sm:p-7 transition-colors hover:border-stone-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white border border-stone-200/80">
                  <Image
                    src={spotlight.images[0] ?? "/images/products/table-lamp.svg"}
                    alt={spotlight.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-4"
                  />
                  {spotlight.badge && (
                    <span className="absolute left-3.5 top-3.5 rounded-md bg-stone-900 px-2.5 py-1 text-xs font-medium text-white">
                      {spotlight.badge}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-amber-800 font-medium">
                      Featured Spotlight • {spotlight.categoryName}
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-semibold text-stone-950 group-hover:text-amber-800 transition-colors">
                      {spotlight.name}
                    </h2>
                  </div>
                  <span className="font-display text-lg font-semibold text-stone-950 shrink-0">
                    {formatCurrency(spotlight.price)}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              Departments
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">
              Browse by Category
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-950"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-stone-300"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-100">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 20vw"
                  className="object-cover transition-opacity group-hover:opacity-90"
                />
              </div>
              <div className="mt-3.5 flex items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-stone-950 group-hover:text-amber-800 transition-colors">
                  {cat.name}
                </h3>
                <span className="text-xs text-stone-500">
                  {cat.productCount ?? 0}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-500 line-clamp-2">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              Editor&apos;s Selection
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">
              Featured Objects
            </h2>
          </div>
          <Link
            href="/products?sort=featured"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-950"
          >
            Shop featured
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredResult.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 md:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-800">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-stone-950">
                Honest Materials
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                Solid walnut, brushed brass, Belgian flax linen, and food-safe
                stoneware built without shortcuts.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-800">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-stone-950">
                Real-Time Inventory
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                Stock counts are validated directly at checkout so every order is
                reserved accurately.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-800">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-stone-950">
                Protected Delivery
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                Orders ship in plastic-free molded pulp packaging with tracked
                delivery updates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full Catalog Preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              Catalog
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">
              Recent Arrivals
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-950"
          >
            Full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {latestResult.products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Studio Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-stone-900 px-6 py-10 text-stone-100 sm:px-10 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-amber-400">
              <Shield className="h-3.5 w-3.5" />
              Customer Guarantee
            </div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Ready to build your workspace or home setup?
            </h2>
            <p className="text-sm text-stone-300">
              Create an account to save your wishlist, store shipping addresses,
              and monitor order progress from dispatch to delivery.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/products"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-stone-950 hover:bg-stone-100 transition-colors"
            >
              Browse All Objects
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-stone-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
