import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/services/catalog";
import { inventoryAdjustSchema } from "@/lib/validators/schemas";
import { ProductModel, type IProduct } from "@/models/Product";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid product ID", 400);
    }

    const body = await request.json();
    const data = inventoryAdjustSchema.parse(body);

    await connectDB();
    const updated = await ProductModel.findByIdAndUpdate(
      id,
      {
        $set: {
          stock: data.stock,
          ...(typeof data.lowStockThreshold === "number"
            ? { lowStockThreshold: data.lowStockThreshold }
            : {}),
        },
      },
      { returnDocument: "after" }
    ).lean();

    if (!updated) {
      return jsonError("Product not found", 404);
    }

    return NextResponse.json({
      product: serializeProduct(updated as IProduct),
    });
  } catch (error) {
    return handleApiError(error, "Unable to update inventory");
  }
}
