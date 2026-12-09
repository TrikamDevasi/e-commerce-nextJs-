import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { connectDB } from "@/lib/db";
import { serializeCategory } from "@/lib/services/catalog";
import { CategoryModel } from "@/models/Category";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Product",
};

export default async function NewProductPage() {
  await connectDB();
  const docs = await CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean();
  const categories = docs.map((c) => serializeCategory(c));

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Catalog Management
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
          Add New Product
        </h1>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
