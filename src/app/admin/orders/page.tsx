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
    <div className="space-y-[30px]">
      <div className="border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
          Orders
        </h1>
      </div>

      <AdminOrdersClient initialOrders={orders} />
    </div>
  );
}
