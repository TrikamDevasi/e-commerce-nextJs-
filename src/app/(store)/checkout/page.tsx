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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 space-y-[30px]">
      <div className="border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] sm:text-[64px] font-black leading-[0.95] text-[#FDFDFD]">
          Complete Your Order
        </h1>
      </div>

      <CheckoutClient user={user} />
    </div>
  );
}
