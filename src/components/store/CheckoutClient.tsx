"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CreditCard,
  Loader2,
  Lock,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/store/StoreProviders";
import { calculateOrderTotals, formatCurrency } from "@/lib/format";
import type { SafeUser } from "@/lib/auth";

interface CheckoutClientProps {
  user: SafeUser | null;
}

export function CheckoutClient({ user }: CheckoutClientProps) {
  const router = useRouter();
  const { items, clearCart, hydrated } = useStore();
  const totals = calculateOrderTotals(items);

  const [street, setStreet] = useState(user?.shippingAddress.street ?? "");
  const [city, setCity] = useState(user?.shippingAddress.city ?? "");
  const [state, setState] = useState(user?.shippingAddress.state ?? "");
  const [postalCode, setPostalCode] = useState(
    user?.shippingAddress.postalCode ?? ""
  );
  const [country, setCountry] = useState(
    user?.shippingAddress.country || "United States"
  );
  const [paymentMethod, setPaymentMethod] = useState<"card_demo" | "cod">(
    "card_demo"
  );
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!hydrated) {
    return (
      <div className="h-72 rounded-xl border border-stone-200 bg-white animate-pulse" />
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center">
        <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-stone-400" />
        <h2 className="font-display text-xl font-medium text-stone-950">
          Nothing to check out
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-800">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-stone-950">
          Sign in to place your order
        </h2>
        <p className="text-sm text-stone-600">
          Your cart items are saved. Sign in or create an account to confirm
          shipping details and track your order.
        </p>
        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
          <Link
            href="/login?next=/checkout"
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
          >
            Sign in
          </Link>
          <Link
            href="/register?next=/checkout"
            className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 hover:bg-stone-50"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          shippingAddress: {
            street,
            city,
            state,
            postalCode,
            country,
          },
          paymentMethod,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to submit order");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/orders/${data.order.id}`);
      router.refresh();
    } catch {
      setError("Network error while submitting your order.");
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 space-y-6 rounded-xl border border-stone-200 bg-white p-6 sm:p-8"
      >
        <div>
          <h2 className="font-display text-xl font-semibold text-stone-950">
            Shipping Details
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Placing order as <strong className="text-stone-900">{user.name}</strong> ({user.email})
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-street"
              className="block text-xs font-medium text-stone-700 mb-1.5"
            >
              Street Address
            </label>
            <input
              id="checkout-street"
              type="text"
              required
              minLength={3}
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="742 Evergreen Terrace, Apt 4B"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-city"
              className="block text-xs font-medium text-stone-700 mb-1.5"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              required
              minLength={2}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Portland"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-xs font-medium text-stone-700 mb-1.5"
            >
              State / Region
            </label>
            <input
              id="checkout-state"
              type="text"
              required
              minLength={2}
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="OR"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-postal"
              className="block text-xs font-medium text-stone-700 mb-1.5"
            >
              Postal Code
            </label>
            <input
              id="checkout-postal"
              type="text"
              required
              minLength={3}
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="97205"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-country"
              className="block text-xs font-medium text-stone-700 mb-1.5"
            >
              Country
            </label>
            <input
              id="checkout-country"
              type="text"
              required
              minLength={2}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-stone-200 pt-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-stone-950">
            Payment Method
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label
              className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                paymentMethod === "card_demo"
                  ? "border-stone-900 bg-stone-50"
                  : "border-stone-200 hover:border-stone-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "card_demo"}
                onChange={() => setPaymentMethod("card_demo")}
                className="mt-1 accent-stone-900"
              />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-stone-950">
                  <CreditCard className="h-4 w-4 text-amber-800" />
                  Instant Card Checkout
                </div>
                <p className="mt-0.5 text-xs text-stone-500">
                  Simulated immediate payment confirmation for local testing.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                paymentMethod === "cod"
                  ? "border-stone-900 bg-stone-50"
                  : "border-stone-200 hover:border-stone-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="mt-1 accent-stone-900"
              />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-stone-950">
                  <Truck className="h-4 w-4 text-amber-800" />
                  Pay on Delivery
                </div>
                <p className="mt-0.5 text-xs text-stone-500">
                  Payment marked pending until courier delivery.
                </p>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-notes"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            Delivery Instructions (Optional)
          </label>
          <textarea
            id="checkout-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Gate code, leave with concierge, etc."
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Confirming Order...
            </>
          ) : (
            `Place Order • ${formatCurrency(totals.total)}`
          )}
        </button>
      </form>

      <aside className="lg:col-span-5 rounded-xl border border-stone-200 bg-white p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-stone-950">
          Order Review ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
        </h2>

        <ul className="divide-y divide-stone-100">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3.5 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-stone-950 truncate">
                  {item.name}
                </p>
                <p className="text-xs text-stone-500">Qty {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold text-stone-950">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2.5 border-t border-stone-200 pt-4 text-sm">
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
            <dt>Tax (8%)</dt>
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
      </aside>
    </div>
  );
}
