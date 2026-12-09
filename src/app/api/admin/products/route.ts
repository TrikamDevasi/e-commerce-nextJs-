import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { serializeProduct } from "@/lib/services/catalog";
import { productSchema } from "@/lib/validators/schemas";
import { CategoryModel } from "@/models/Category";
import { ProductModel, type IProduct } from "@/models/Product";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const products = await ProductModel.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      products: products.map((p) => serializeProduct(p as IProduct)),
    });
  } catch (error) {
    return handleApiError(error, "Unable to load admin products");
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const data = productSchema.parse(body);

    await connectDB();

    const category = await CategoryModel.findById(data.categoryId).lean();
    if (!category) {
      return jsonError("Selected category does not exist", 400);
    }

    const slug = data.slug?.trim() || slugify(data.name);

    const created = await ProductModel.create({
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
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to create product");
  }
}
