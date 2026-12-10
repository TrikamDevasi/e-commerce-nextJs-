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
      <div className="h-72 rounded-[8px] border border-[#374151] bg-[#212121]" />
    );
  }

  if (items.length === 0) {
    return (
      <div className="ds-card px-6 py-16 text-center">
        <ShoppingBag className="mx-auto mb-3 h-8 w-8 text-[#A1A1AA]" />
        <h2 className="font-display text-3xl font-black text-[#FDFDFD]">
          Nothing to check out
        </h2>
        <p className="mt-1.5 text-sm font-light text-[#A1A1AA]">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link href="/products" className="btn-primary mt-5">
          Browse Products
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg ds-card p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#374151] text-[#9E9EFF]">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="font-display text-3xl font-black text-[#FDFDFD]">
          Sign in to place your order
        </h2>
        <p className="text-sm font-light text-[#A1A1AA]">
          Your cart items are saved. Sign in or create an account to confirm
          shipping details and track your order.
        </p>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
          <Link href="/login?next=/checkout" className="btn-primary">
            Sign in
          </Link>
          <Link href="/register?next=/checkout" className="btn-secondary">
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
    <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12 lg:items-start">
      <form onSubmit={handleSubmit} className="lg:col-span-7 ds-card p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
            Shipping Details
          </h2>
          <p className="mt-1 text-sm font-light text-[#A1A1AA]">
            Placing order as <strong className="font-normal text-[#FDFDFD]">{user.name}</strong> ({user.email})
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[4px] border border-[#FF6B6B] px-4 py-3 text-sm text-[#FF6B6B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-street"
              className="block text-xs text-[#A1A1AA] mb-1.5"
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
              className="ds-input"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-city"
              className="block text-xs text-[#A1A1AA] mb-1.5"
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
              className="ds-input"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-xs text-[#A1A1AA] mb-1.5"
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
              className="ds-input"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-postal"
              className="block text-xs text-[#A1A1AA] mb-1.5"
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
              className="ds-input"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-country"
              className="block text-xs text-[#A1A1AA] mb-1.5"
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
              className="ds-input"
            />
          </div>
        </div>

        <div className="border-t border-[#374151] pt-5 space-y-3">
          <h3 className="text-base font-medium text-[#FDFDFD]">
            Payment Method
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label
              className={`flex items-start gap-3 rounded-[4px] border p-4 cursor-pointer transition-colors ${
                paymentMethod === "card_demo"
                  ? "border-[#9E9EFF] bg-[#1A1A1A]"
                  : "border-[#374151] hover:border-[#FDFDFD]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "card_demo"}
                onChange={() => setPaymentMethod("card_demo")}
                className="mt-1 accent-[#9E9EFF]"
              />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#FDFDFD]">
                  <CreditCard className="h-4 w-4 text-[#9E9EFF]" />
                  Instant Card Checkout
                </div>
                <p className="mt-0.5 text-xs font-light text-[#A1A1AA]">
                  Simulated payment confirmation.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 rounded-[4px] border p-4 cursor-pointer transition-colors ${
                paymentMethod === "cod"
                  ? "border-[#9E9EFF] bg-[#1A1A1A]"
                  : "border-[#374151] hover:border-[#FDFDFD]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="mt-1 accent-[#9E9EFF]"
              />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#FDFDFD]">
                  <Truck className="h-4 w-4 text-[#9E9EFF]" />
                  Pay on Delivery
                </div>
                <p className="mt-0.5 text-xs font-light text-[#A1A1AA]">
                  Marked pending until delivery.
                </p>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-notes"
            className="block text-xs text-[#A1A1AA] mb-1.5"
          >
            Delivery Instructions (Optional)
          </label>
          <textarea
            id="checkout-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Gate code, leave with concierge, etc."
            className="ds-textarea"
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Confirming Order...
            </>
          ) : (
            `Place Order — ${formatCurrency(totals.total)}`
          )}
        </button>
      </form>

      <aside className="lg:col-span-5 ds-card p-6 space-y-5">
        <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
          Order Review ({items.reduce((acc, i) => acc + i.quantity, 0)})
        </h2>

        <ul className="divide-y divide-[#374151]">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3.5 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#FDFDFD] truncate">{item.name}</p>
                <p className="font-mono text-xs text-[#A1A1AA]">
                  Qty {item.quantity}
                </p>
              </div>
              <span className="font-mono text-sm text-[#FDFDFD]">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2.5 border-t border-[#374151] pt-4 text-sm">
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
            <dt>Tax (8%)</dt>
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
      </aside>
    </div>
  );
}
