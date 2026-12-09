import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAuth } from "@/lib/auth";
import { reviewCreateSchema } from "@/lib/validators/schemas";
import { ProductModel } from "@/models/Product";
import { ReviewModel } from "@/models/Review";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const { slug } = await context.params;
    const body = await request.json();
    const data = reviewCreateSchema.parse(body);

    await connectDB();

    const product = await ProductModel.findOne({ slug, isActive: true });
    if (!product) {
      return jsonError("Product not found", 404);
    }

    const review = await ReviewModel.findOneAndUpdate(
      { product: product._id, user: auth.user.id },
      {
        $set: {
          userName: auth.user.name,
          rating: data.rating,
          title: data.title,
          comment: data.comment,
        },
      },
      { upsert: true, returnDocument: "after" }
    );

    const stats = await ReviewModel.aggregate<{
      avgRating: number;
      count: number;
    }>([
      { $match: { product: product._id } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    const summary = stats[0];
    if (summary) {
      product.ratingAverage = Math.round(summary.avgRating * 10) / 10;
      product.reviewCount = summary.count;
      await product.save();
    }

    return NextResponse.json(
      {
        review: {
          id: review._id.toString(),
          userName: review.userName,
          rating: review.rating,
          title: review.title,
          comment: review.comment,
          createdAt: review.createdAt.toISOString(),
        },
        ratingAverage: product.ratingAverage,
        reviewCount: product.reviewCount,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to submit review");
  }
}
