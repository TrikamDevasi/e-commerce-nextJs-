import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/store/OrderStatusBadge";
import { DatabaseUnavailableState } from "@/components/store/DatabaseUnavailableState";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatCurrency } from "@/lib/format";
import { OrderModel, type IOrder } from "@/models/Order";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order History",
};

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/orders");
  }

  let orders: IOrder[] = [];
  try {
    await connectDB();
    orders = (await OrderModel.find({ user: user.id })
      .sort({ createdAt: -1 })
      .lean()) as IOrder[];
  } catch (error) {
    console.error("[OrdersPage] Failed to load orders:", error);
    return <DatabaseUnavailableState title="Order history unavailable" />;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8 space-y-[30px]">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] sm:text-[64px] font-black leading-[0.95] text-[#FDFDFD]">
          Order History
        </h1>
        <Link href="/products" className="btn-secondary">
          Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="ds-card px-6 py-16 text-center">
          <Package className="mx-auto mb-3 h-8 w-8 text-[#A1A1AA]" />
          <h2 className="font-display text-3xl font-black text-[#FDFDFD]">
            No orders placed yet
          </h2>
          <p className="mt-1.5 text-sm font-light text-[#A1A1AA]">
            Once you complete a checkout, your orders and tracking status will
            appear here.
          </p>
          <Link href="/products" className="btn-primary mt-6">
            Browse Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id.toString()}
              href={`/orders/${order._id.toString()}`}
              className="block ds-card p-5 transition-colors hover:border-[#FDFDFD]/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-medium text-[#FDFDFD]">
                    {order.orderNumber}
                  </p>
                  <p className="mt-1 text-xs font-light text-[#A1A1AA]">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    • {order.items.reduce((acc, i) => acc + i.quantity, 0)} items
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <span className="font-mono text-base font-medium text-[#FDFDFD] pl-2">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
