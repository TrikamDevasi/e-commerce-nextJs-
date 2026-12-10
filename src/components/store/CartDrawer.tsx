"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/components/store/StoreProviders";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "@/lib/format";

export function CartDrawer() {
  const {
    items,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useStore();

  if (!isDrawerOpen) return null;

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
    >
      <div
        className="fixed inset-0 bg-black/70"
        onClick={closeDrawer}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#212121] border-l border-[#374151] text-[#FDFDFD]">
        <div className="flex items-center justify-between border-b border-[#374151] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#FDFDFD]" />
            <h2 className="font-display text-2xl font-black tracking-tight text-[#FDFDFD]">
              Cart
            </h2>
            <span className="border border-[#374151] rounded-[4px] px-2 py-0.5 font-mono text-xs text-[#9E9EFF]">
              {items.reduce((acc, item) => acc + item.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#374151] text-[#FDFDFD] hover:border-[#FDFDFD] cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#374151] bg-[#1A1A1A] px-5 py-2.5 text-xs text-[#A1A1AA]">
          {freeShippingRemaining > 0 ? (
            <span>
              Add{" "}
              <strong className="font-medium text-[#FDFDFD]">
                {formatCurrency(freeShippingRemaining)}
              </strong>{" "}
              more for complimentary shipping.
            </span>
          ) : (
            <span className="font-medium text-[#9E9EFF]">
              Complimentary standard shipping unlocked.
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#374151] text-[#A1A1AA]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="text-base font-medium text-[#FDFDFD]">
                Your cart is empty
              </p>
              <p className="mt-1 max-w-xs text-sm font-light text-[#A1A1AA]">
                Explore objects for workspace, kitchen, and living.
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="btn-primary mt-5"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#374151]">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-normal text-[#FDFDFD] hover:text-[#9E9EFF] line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="shrink-0 p-1 text-[#A1A1AA] hover:text-[#FF6B6B] cursor-pointer transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-[4px] border border-[#374151] bg-[#212121]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="p-1.5 text-[#A1A1AA] hover:text-[#FDFDFD] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center font-mono text-xs text-[#FDFDFD]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="p-1.5 text-[#A1A1AA] hover:text-[#FDFDFD] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-medium text-[#FDFDFD]">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#374151] bg-[#212121] px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#A1A1AA]">Subtotal</span>
              <span className="font-display text-2xl font-black text-[#FDFDFD]">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="btn-secondary w-full"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="btn-primary w-full"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
