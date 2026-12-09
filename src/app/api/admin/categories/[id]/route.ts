import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { serializeCategory } from "@/lib/services/catalog";
import { categorySchema } from "@/lib/validators/schemas";
import { CategoryModel } from "@/models/Category";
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
      return jsonError("Invalid category ID", 400);
    }

    const body = await request.json();
    const data = categorySchema.parse(body);

    await connectDB();
    const slug = data.slug?.trim() || slugify(data.name);

    const updated = await CategoryModel.findByIdAndUpdate(
      id,
      {
        $set: {
          name: data.name,
          slug,
          description: data.description,
          image: data.image,
          displayOrder: data.displayOrder,
          isActive: data.isActive,
        },
      },
      { returnDocument: "after" }
    ).lean();

    if (!updated) {
      return jsonError("Category not found", 404);
    }

    // Keep denormalized product category fields synchronized
    await ProductModel.updateMany(
      { category: updated._id },
      {
        $set: {
          categorySlug: updated.slug,
          categoryName: updated.name,
        },
      }
    );

    const count = await ProductModel.countDocuments({ category: updated._id });

    return NextResponse.json({
      category: serializeCategory(updated, count),
    });
  } catch (error) {
    return handleApiError(error, "Unable to update category");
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
      return jsonError("Invalid category ID", 400);
    }

    await connectDB();
    const productCount = await ProductModel.countDocuments({ category: id });
    if (productCount > 0) {
      return jsonError(
        `Cannot delete category while ${productCount} product(s) still belong to it`,
        409
      );
    }

    const deleted = await CategoryModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return jsonError("Category not found", 404);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Unable to delete category");
  }
}
