import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { getActiveCategoriesWithCounts } from "@/lib/services/catalog";

export async function GET() {
  try {
    const categories = await getActiveCategoriesWithCounts();
    return NextResponse.json({ categories });
  } catch (error) {
    return handleApiError(error, "Unable to load categories");
  }
}
