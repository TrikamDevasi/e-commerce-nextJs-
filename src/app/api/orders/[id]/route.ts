import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAuth } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid order ID", 400);
    }

    await connectDB();
    const order = await OrderModel.findById(id).lean();
    if (!order) {
      return jsonError("Order not found", 404);
    }

    const isOwner = order.user.toString() === auth.user.id;
    if (!isOwner && auth.user.role !== "admin") {
      return jsonError("Access denied", 403);
    }

    return NextResponse.json({
      order: {
        id: order._id.toString(),
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        items: order.items.map((item) => ({
          ...item,
          productId: item.productId.toString(),
        })),
        subtotal: order.subtotal,
        shippingFee: order.shippingFee,
        tax: order.tax,
        total: order.total,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        shippingAddress: order.shippingAddress,
        notes: order.notes,
        createdAt: order.createdAt.toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to load order");
  }
}

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid order ID", 400);
    }

    await connectDB();
    const order = await OrderModel.findById(id);
    if (!order) {
      return jsonError("Order not found", 404);
    }

    if (order.user.toString() !== auth.user.id) {
      return jsonError("Access denied", 403);
    }

    if (order.status !== "pending") {
      return jsonError(
        "Only pending orders can be cancelled by the customer",
        409
      );
    }

    order.status = "cancelled";
    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }
    await order.save();

    // Restore product stock
    for (const item of order.items) {
      await ProductModel.updateOne(
        { _id: item.productId },
        { $inc: { stock: item.quantity } }
      );
    }

    return NextResponse.json({
      order: {
        id: order._id.toString(),
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to cancel order");
  }
}
