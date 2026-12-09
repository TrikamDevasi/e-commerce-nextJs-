import type { Metadata } from "next";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";
import { connectDB } from "@/lib/db";
import { ensureCatalogSeeded } from "@/lib/seed";
import { serializeCategory } from "@/lib/services/catalog";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Categories",
};

export default async function AdminCategoriesPage() {
  await connectDB();
  await ensureCatalogSeeded();
  const [docs, counts] = await Promise.all([
    CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean(),
    ProductModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$categorySlug", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [c._id, c.count]));
  const categories = docs.map((cat) =>
    serializeCategory(cat, countMap.get(cat.slug) ?? 0)
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Catalog Taxonomy
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
          Categories
        </h1>
      </div>

      <AdminCategoriesClient initialCategories={categories} />
    </div>
  );
}
