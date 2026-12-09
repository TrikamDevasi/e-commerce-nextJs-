import crypto from "node:crypto";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAuth } from "@/lib/auth";
import { calculateOrderTotals } from "@/lib/format";
import { checkoutSchema } from "@/lib/validators/schemas";
import { OrderModel, type OrderItem } from "@/models/Order";
import { ProductModel } from "@/models/Product";

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KM-${datePart}-${suffix}`;
}

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const orders = await OrderModel.find({ user: auth.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      orders: orders.map((order) => ({
        id: order._id.toString(),
        orderNumber: order.orderNumber,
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
      })),
    });
  } catch (error) {
    return handleApiError(error, "Unable to load orders");
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const data = checkoutSchema.parse(body);

    await connectDB();

    // Consolidate quantities by product ID
    const qtyByProduct = new Map<string, number>();
    for (const item of data.items) {
      if (!mongoose.Types.ObjectId.isValid(item.productId)) {
        return jsonError("Invalid product identifier in cart", 400);
      }
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    const productIds = Array.from(qtyByProduct.keys());
    const dbProducts = await ProductModel.find({
      _id: { $in: productIds },
      isActive: true,
    }).lean();

    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));
    const orderItems: OrderItem[] = [];

    for (const [productId, requestedQty] of qtyByProduct.entries()) {
      const product = productMap.get(productId);
      if (!product) {
        return jsonError("One or more items in your cart are no longer available", 400);
      }
      if (product.stock < requestedQty) {
        return jsonError(
          `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          409
        );
      }
      orderItems.push({
        productId: product._id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        image: product.images[0] ?? "/images/products/table-lamp.svg",
        price: product.price,
        quantity: requestedQty,
      });
    }

    // Atomically decrement inventory with rollback safety
    const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
    for (const item of orderItems) {
      const updated = await ProductModel.findOneAndUpdate(
        {
          _id: item.productId,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { returnDocument: "after" }
      );

      if (!updated) {
        for (const prev of decremented) {
          await ProductModel.updateOne(
            { _id: prev.productId },
            { $inc: { stock: prev.quantity } }
          );
        }
        return jsonError(
          `Stock changed for ${item.name} during checkout. Please review your cart.`,
          409
        );
      }

      decremented.push({ productId: item.productId, quantity: item.quantity });
    }

    const totals = calculateOrderTotals(orderItems);

    const created = await OrderModel.create({
      orderNumber: generateOrderNumber(),
      user: auth.user.id,
      customerName: auth.user.name,
      customerEmail: auth.user.email,
      items: orderItems,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      tax: totals.tax,
      total: totals.total,
      status: "pending",
      paymentStatus: data.paymentMethod === "card_demo" ? "paid" : "pending",
      paymentMethod: data.paymentMethod,
      shippingAddress: data.shippingAddress,
      notes: data.notes ?? "",
    });

    return NextResponse.json(
      {
        order: {
          id: created._id.toString(),
          orderNumber: created.orderNumber,
          total: created.total,
          status: created.status,
          paymentStatus: created.paymentStatus,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to place order");
  }
}
