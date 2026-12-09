import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { orderStatusUpdateSchema } from "@/lib/validators/schemas";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid order ID", 400);
    }

    const body = await request.json();
    const data = orderStatusUpdateSchema.parse(body);

    await connectDB();
    const order = await OrderModel.findById(id);
    if (!order) {
      return jsonError("Order not found", 404);
    }

    const prevStatus = order.status;
    if (data.status) {
      order.status = data.status;
    }
    if (data.paymentStatus) {
      order.paymentStatus = data.paymentStatus;
    }

    // Restore stock when transitioning from an active status to cancelled
    if (prevStatus !== "cancelled" && order.status === "cancelled") {
      for (const item of order.items) {
        await ProductModel.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.quantity } }
        );
      }
      if (order.paymentStatus === "paid") {
        order.paymentStatus = "refunded";
      }
    }

    await order.save();

    return NextResponse.json({
      order: {
        id: order._id.toString(),
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to update order");
  }
}
