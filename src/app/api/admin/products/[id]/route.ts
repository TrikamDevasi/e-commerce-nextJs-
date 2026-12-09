import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { serializeProduct } from "@/lib/services/catalog";
import { productSchema } from "@/lib/validators/schemas";
import { CategoryModel } from "@/models/Category";
import { ProductModel, type IProduct } from "@/models/Product";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid product ID", 400);
    }

    await connectDB();
    const product = await ProductModel.findById(id).lean();
    if (!product) {
      return jsonError("Product not found", 404);
    }

    return NextResponse.json({
      product: serializeProduct(product as IProduct),
    });
  } catch (error) {
    return handleApiError(error, "Unable to fetch product");
  }
}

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
    const data = productSchema.parse(body);

    await connectDB();

    const category = await CategoryModel.findById(data.categoryId).lean();
    if (!category) {
      return jsonError("Selected category does not exist", 400);
    }

    const slug = data.slug?.trim() || slugify(data.name);

    const updated = await ProductModel.findByIdAndUpdate(
      id,
      {
        $set: {
          name: data.name,
          slug,
          sku: data.sku,
          description: data.description,
          price: data.price,
          compareAtPrice: data.compareAtPrice,
          category: category._id,
          categorySlug: category.slug,
          categoryName: category.name,
          images: data.images,
          stock: data.stock,
          lowStockThreshold: data.lowStockThreshold,
          badge: data.badge,
          isFeatured: data.isFeatured,
          isActive: data.isActive,
          specs: data.specs,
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
    return handleApiError(error, "Unable to update product");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid product ID", 400);
    }

    await connectDB();
    const deleted = await ProductModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return jsonError("Product not found", 404);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Unable to delete product");
  }
}
