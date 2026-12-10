import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { ArrowLeft } from "lucide-react";
import { CancelOrderButton } from "@/components/store/CancelOrderButton";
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
  title: "Order Details",
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/orders");
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  let order: IOrder | null = null;
  try {
    await connectDB();
    order = (await OrderModel.findById(id).lean()) as IOrder | null;
  } catch (error) {
    console.error("[OrderDetailPage] Failed to load order:", error);
    return <DatabaseUnavailableState title="Order details unavailable" />;
  }

  if (!order) {
    notFound();
  }

  if (order.user.toString() !== user.id && user.role !== "admin") {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Order History
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-stone-200 bg-white p-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            Order Confirmation
          </p>
          <h1 className="font-mono text-2xl font-semibold text-stone-950">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-stone-500">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2.5">
          <div className="flex items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          {order.status === "pending" && order.user.toString() === user.id && (
            <CancelOrderButton orderId={order._id.toString()} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-stone-200 bg-white overflow-hidden">
          <div className="border-b border-stone-200 bg-stone-50 px-5 py-3">
            <h2 className="font-display text-sm font-semibold text-stone-900">
              Items Ordered
            </h2>
          </div>
          <ul className="divide-y divide-stone-100">
            {order.items.map((item) => (
              <li
                key={item.productId.toString()}
                className="flex items-center gap-4 p-5"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-display text-sm font-medium text-stone-950 hover:text-amber-800"
                  >
                    {item.name}
                  </Link>
                  <p className="font-mono text-xs text-stone-400">{item.sku}</p>
                  <p className="text-xs text-stone-600">
                    {item.quantity} &times; {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-display text-sm font-semibold text-stone-950">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-stone-200 bg-white p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-stone-900">
              Summary
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-stone-600">
                <dt>Subtotal</dt>
                <dd className="font-medium text-stone-950">
                  {formatCurrency(order.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Shipping</dt>
                <dd className="font-medium text-stone-950">
                  {order.shippingFee === 0
                    ? "Complimentary"
                    : formatCurrency(order.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Tax</dt>
                <dd className="font-medium text-stone-950">
                  {formatCurrency(order.tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2.5 font-semibold text-stone-950">
                <dt>Total</dt>
                <dd className="font-display text-base">
                  {formatCurrency(order.total)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5 space-y-2 text-sm">
            <h2 className="font-display text-sm font-semibold text-stone-900">
              Shipping Address
            </h2>
            <p className="text-stone-700">{order.customerName}</p>
            <p className="text-stone-600">{order.shippingAddress.street}</p>
            <p className="text-stone-600">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.postalCode}
            </p>
            <p className="text-stone-600">{order.shippingAddress.country}</p>
            {order.notes && (
              <p className="pt-2 border-t border-stone-100 text-xs text-stone-500">
                Note: {order.notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
