"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/components/store/StoreProviders";
import {
  calculateOrderTotals,
  FREE_SHIPPING_THRESHOLD,
  formatCurrency,
} from "@/lib/format";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, hydrated } = useStore();
  const totals = calculateOrderTotals(items);
  const freeShippingRemaining = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - totals.subtotal
  );

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="h-64 rounded-[8px] border border-[#374151] bg-[#212121]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 space-y-[30px]">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] sm:text-[64px] font-black leading-[0.95] text-[#FDFDFD]">
          Shopping Cart
        </h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="btn-tertiary text-xs text-[#A1A1AA] hover:text-[#FF6B6B]"
          >
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="ds-card px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#374151] text-[#A1A1AA]">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <h2 className="font-display text-3xl font-black text-[#FDFDFD]">
            Your shopping cart is empty
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm font-light text-[#A1A1AA]">
            Explore the catalog to add workspace objects, lighting, and kitchen
            staples.
          </p>
          <Link href="/products" className="btn-primary mt-6">
            Explore Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-[8px] border border-[#374151] bg-[#1A1A1A] px-4 py-3 text-xs text-[#A1A1AA]">
              {freeShippingRemaining > 0 ? (
                <span>
                  Add{" "}
                  <strong className="font-medium text-[#FDFDFD]">
                    {formatCurrency(freeShippingRemaining)}
                  </strong>{" "}
                  more to qualify for free standard shipping.
                </span>
              ) : (
                <span className="font-medium text-[#9E9EFF]">
                  Complimentary standard shipping unlocked.
                </span>
              )}
            </div>

            <ul className="divide-y divide-[#374151] rounded-[8px] border border-[#374151] bg-[#212121]">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="text-base font-normal text-[#FDFDFD] hover:text-[#9E9EFF]"
                    >
                      {item.name}
                    </Link>
                    <p className="font-mono text-xs text-[#A1A1AA]">
                      SKU: {item.sku}
                    </p>
                    <p className="font-mono text-sm text-[#A1A1AA]">
                      {formatCurrency(item.price)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex h-10 items-center rounded-[4px] border border-[#374151] bg-[#212121]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-2.5 text-[#A1A1AA] hover:text-[#FDFDFD] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center font-mono text-sm text-[#FDFDFD]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-2.5 text-[#A1A1AA] hover:text-[#FDFDFD] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="w-24 text-right font-mono text-base font-medium text-[#FDFDFD]">
                      {formatCurrency(item.price * item.quantity)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#A1A1AA] hover:text-[#FF6B6B] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4 ds-card space-y-5">
            <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
              Order Summary
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between text-[#A1A1AA]">
                <dt>Subtotal</dt>
                <dd className="font-mono text-[#FDFDFD]">
                  {formatCurrency(totals.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <dt>Shipping</dt>
                <dd className="font-mono text-[#FDFDFD]">
                  {totals.shippingFee === 0
                    ? "Complimentary"
                    : formatCurrency(totals.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <dt>Estimated Tax (8%)</dt>
                <dd className="font-mono text-[#FDFDFD]">
                  {formatCurrency(totals.tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#374151] pt-3 text-base font-medium text-[#FDFDFD]">
                <dt>Total</dt>
                <dd className="font-display text-2xl font-black">
                  {formatCurrency(totals.total)}
                </dd>
              </div>
            </dl>

            <Link href="/checkout" className="btn-primary w-full">
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/products"
              className="btn-tertiary w-full justify-center text-xs text-[#A1A1AA]"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
