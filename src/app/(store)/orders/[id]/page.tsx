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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8 space-y-[30px]">
      <Link href="/orders" className="btn-tertiary text-xs text-[#A1A1AA]">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Order History
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 ds-card p-6">
        <div className="space-y-1.5">
          <h1 className="font-mono text-2xl sm:text-3xl font-medium text-[#FDFDFD]">
            {order.orderNumber}
          </h1>
          <p className="text-xs font-light text-[#A1A1AA]">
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

      <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-[8px] border border-[#374151] bg-[#212121] overflow-hidden">
          <div className="border-b border-[#374151] bg-[#1A1A1A] px-5 py-3">
            <h2 className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
              Items Ordered
            </h2>
          </div>
          <ul className="divide-y divide-[#374151]">
            {order.items.map((item) => (
              <li
                key={item.productId.toString()}
                className="flex items-center gap-4 p-5"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]">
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
                    className="text-sm font-normal text-[#FDFDFD] hover:text-[#9E9EFF]"
                  >
                    {item.name}
                  </Link>
                  <p className="font-mono text-xs text-[#A1A1AA]">{item.sku}</p>
                  <p className="font-mono text-xs text-[#A1A1AA]">
                    {item.quantity} &times; {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-mono text-sm font-medium text-[#FDFDFD]">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="ds-card p-5 space-y-3">
            <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
              Summary
            </h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#A1A1AA]">
                <dt>Subtotal</dt>
                <dd className="font-mono text-[#FDFDFD]">
                  {formatCurrency(order.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <dt>Shipping</dt>
                <dd className="font-mono text-[#FDFDFD]">
                  {order.shippingFee === 0
                    ? "Complimentary"
                    : formatCurrency(order.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <dt>Tax</dt>
                <dd className="font-mono text-[#FDFDFD]">
                  {formatCurrency(order.tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#374151] pt-2.5 font-medium text-[#FDFDFD]">
                <dt>Total</dt>
                <dd className="font-display text-2xl font-black">
                  {formatCurrency(order.total)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="ds-card p-5 space-y-1.5 text-sm font-light">
            <h2 className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-[#A1A1AA] mb-2">
              Shipping Address
            </h2>
            <p className="font-normal text-[#FDFDFD]">{order.customerName}</p>
            <p className="text-[#A1A1AA]">{order.shippingAddress.street}</p>
            <p className="text-[#A1A1AA]">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.postalCode}
            </p>
            <p className="text-[#A1A1AA]">{order.shippingAddress.country}</p>
            {order.notes && (
              <p className="pt-2 border-t border-[#374151] text-xs text-[#A1A1AA]">
                Note: {order.notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
