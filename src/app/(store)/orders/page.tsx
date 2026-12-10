import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/store/OrderStatusBadge";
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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            Orders
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
            Order History
          </h1>
        </div>
        <Link
          href="/products"
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-50"
        >
          Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-stone-400" />
          <h2 className="font-display text-xl font-medium text-stone-950">
            No orders placed yet
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Once you complete a checkout, your orders and tracking status will
            appear here.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
          >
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
              className="block rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-stone-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-stone-950">
                    {order.orderNumber}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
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
                  <span className="font-display text-base font-semibold text-stone-950 pl-2">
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
