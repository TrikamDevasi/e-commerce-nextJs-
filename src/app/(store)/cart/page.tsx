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
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="h-64 rounded-xl border border-stone-200 bg-white animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            Bag
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
            Shopping Cart
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-stone-500 hover:text-rose-700 cursor-pointer"
          >
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-medium text-stone-950">
            Your shopping cart is empty
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-500">
            Browse our catalog to add deskware, coffee tools, and home lighting
            to your bag.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
          >
            Explore Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-xl border border-stone-200 bg-white px-5 py-3 text-xs text-stone-600">
              {freeShippingRemaining > 0 ? (
                <span>
                  Add{" "}
                  <strong className="text-stone-950">
                    {formatCurrency(freeShippingRemaining)}
                  </strong>{" "}
                  more to qualify for free standard shipping.
                </span>
              ) : (
                <span className="font-medium text-emerald-700">
                  Complimentary standard shipping unlocked.
                </span>
              )}
            </div>

            <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-50"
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
                      className="font-display text-base font-medium text-stone-950 hover:text-amber-800"
                    >
                      {item.name}
                    </Link>
                    <p className="font-mono text-xs text-stone-400">
                      SKU: {item.sku}
                    </p>
                    <p className="text-sm font-medium text-stone-700">
                      {formatCurrency(item.price)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-lg border border-stone-300 bg-stone-50">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-2 text-stone-700 hover:text-stone-950 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-stone-950">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-2 text-stone-700 hover:text-stone-950 disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="w-24 text-right font-display text-base font-semibold text-stone-950">
                      {formatCurrency(item.price * item.quantity)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4 rounded-xl border border-stone-200 bg-white p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-stone-950">
              Order Summary
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between text-stone-600">
                <dt>Subtotal</dt>
                <dd className="font-medium text-stone-950">
                  {formatCurrency(totals.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Shipping</dt>
                <dd className="font-medium text-stone-950">
                  {totals.shippingFee === 0
                    ? "Complimentary"
                    : formatCurrency(totals.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Estimated Tax (8%)</dt>
                <dd className="font-medium text-stone-950">
                  {formatCurrency(totals.tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-semibold text-stone-950">
                <dt>Total</dt>
                <dd className="font-display text-lg">
                  {formatCurrency(totals.total)}
                </dd>
              </div>
            </dl>

            <Link
              href="/checkout"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/products"
              className="block text-center text-xs font-medium text-stone-600 hover:text-stone-950"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
