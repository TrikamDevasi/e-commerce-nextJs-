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
    <div className="space-y-[30px]">
      <div className="border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
          Categories
        </h1>
      </div>

      <AdminCategoriesClient initialCategories={categories} />
    </div>
  );
}
