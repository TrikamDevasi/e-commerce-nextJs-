import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutClient } from "@/components/store/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Secure Checkout
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
          Complete Your Order
        </h1>
      </div>

      <CheckoutClient user={user} />
    </div>
  );
}
