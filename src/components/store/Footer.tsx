import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <BrandMark invert />
            <p className="max-w-md text-sm leading-relaxed text-stone-400">
              Thoughtful everyday objects for workspace, kitchen, lighting, and
              carry. Built with durable natural materials and transparent stock
              availability.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-stone-100">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/workspace"
                  className="hover:text-white transition-colors"
                >
                  Workspace
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/kitchen-dining"
                  className="hover:text-white transition-colors"
                >
                  Kitchen &amp; Dining
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/lighting-living"
                  className="hover:text-white transition-colors"
                >
                  Lighting &amp; Living
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/everyday-carry"
                  className="hover:text-white transition-colors"
                >
                  Everyday Carry
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-stone-100">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="hover:text-white transition-colors"
                >
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition-colors">
                  Order History
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className="hover:text-white transition-colors"
                >
                  Customer Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-stone-800 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Kanso Market. Original storefront build.</p>
          <p>Next.js App Router • TypeScript • Tailwind CSS • MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
