import { NextResponse } from "next/server";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { getProductBySlugWithReviews } from "@/lib/services/catalog";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const result = await getProductBySlugWithReviews(slug);
    if (!result.product) {
      return jsonError("Product not found", 404);
    }
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Unable to load product");
  }
}
