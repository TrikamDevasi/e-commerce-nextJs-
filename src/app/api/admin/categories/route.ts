import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { serializeCategory } from "@/lib/services/catalog";
import { categorySchema } from "@/lib/validators/schemas";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const [categories, counts] = await Promise.all([
      CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean(),
      ProductModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$categorySlug", count: { $sum: 1 } } },
      ]),
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    return NextResponse.json({
      categories: categories.map((cat) =>
        serializeCategory(cat, countMap.get(cat.slug) ?? 0)
      ),
    });
  } catch (error) {
    return handleApiError(error, "Unable to load categories");
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const data = categorySchema.parse(body);

    await connectDB();
    const slug = data.slug?.trim() || slugify(data.name);

    const created = await CategoryModel.create({
      name: data.name,
      slug,
      description: data.description,
      image: data.image,
      displayOrder: data.displayOrder,
      isActive: data.isActive,
    });

    return NextResponse.json(
      { category: serializeCategory(created, 0) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to create category");
  }
}
