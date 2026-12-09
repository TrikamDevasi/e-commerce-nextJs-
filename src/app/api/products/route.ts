import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { queryStoreProducts } from "@/lib/services/catalog";
import type { SortOption } from "@/types/store";

const VALID_SORTS: ReadonlySet<string> = new Set([
  "featured",
  "price_asc",
  "price_desc",
  "newest",
  "rating",
]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const category = searchParams.get("category") ?? "";
    const rawSort = searchParams.get("sort") ?? "featured";
    const sort: SortOption = VALID_SORTS.has(rawSort)
      ? (rawSort as SortOption)
      : "featured";

    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const minPrice = minPriceParam ? Number(minPriceParam) : undefined;
    const maxPrice = maxPriceParam ? Number(maxPriceParam) : undefined;
    const inStock = searchParams.get("inStock") === "true";
    const featuredParam = searchParams.get("featured");
    const featured =
      featuredParam === "true" ? true : featuredParam === "false" ? false : undefined;
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "12") || 12;

    const result = await queryStoreProducts({
      q,
      category,
      sort,
      minPrice,
      maxPrice,
      inStock,
      featured,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Unable to load products");
  }
}
