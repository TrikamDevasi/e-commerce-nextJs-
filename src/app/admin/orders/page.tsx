import type { Metadata } from "next";
import {
  AdminOrdersClient,
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersClient";
import { connectDB } from "@/lib/db";
import { OrderModel } from "@/models/Order";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Orders",
};

export default async function AdminOrdersPage() {
  await connectDB();
  const docs = await OrderModel.find().sort({ createdAt: -1 }).lean();
  const orders: AdminOrderRow[] = docs.map((order) => ({
    id: order._id.toString(),
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    total: order.total,
    status: order.status,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Fulfillment
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
          Orders
        </h1>
      </div>

      <AdminOrdersClient initialOrders={orders} />
    </div>
  );
}
