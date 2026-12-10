import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#374151] bg-[#212121] text-[#FDFDFD]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 lg:py-[72px]">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <BrandMark />
            <p className="max-w-md text-[14.688px] font-light leading-relaxed text-[#A1A1AA]">
              Editorial everyday objects for workspace, kitchen, lighting, and
              carry. Real inventory, direct materials, zero ornament.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14.688px] font-normal">
              <li>
                <Link href="/products" className="btn-tertiary">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories/workspace" className="btn-tertiary">
                  Workspace
                </Link>
              </li>
              <li>
                <Link href="/categories/kitchen-dining" className="btn-tertiary">
                  Kitchen &amp; Dining
                </Link>
              </li>
              <li>
                <Link href="/categories/lighting-living" className="btn-tertiary">
                  Lighting &amp; Living
                </Link>
              </li>
              <li>
                <Link href="/categories/everyday-carry" className="btn-tertiary">
                  Everyday Carry
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14.688px] font-normal">
              <li>
                <Link href="/cart" className="btn-tertiary">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="btn-tertiary">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/orders" className="btn-tertiary">
                  Order History
                </Link>
              </li>
              <li>
                <Link href="/profile" className="btn-tertiary">
                  Customer Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#374151] pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Kanso Market.</p>
          <p>Complimentary shipping on orders over $150</p>
        </div>
      </div>
    </footer>
  );
}
