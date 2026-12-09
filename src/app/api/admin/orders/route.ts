import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { OrderModel } from "@/models/Order";

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    await connectDB();

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") {
      filter.status = status;
    }
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { orderNumber: regex },
        { customerName: regex },
        { customerEmail: regex },
      ];
    }

    const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      orders: orders.map((order) => ({
        id: order._id.toString(),
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
        total: order.total,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleApiError(error, "Unable to load admin orders");
  }
}
