import type { Metadata } from "next";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { ProductForm } from "@/components/admin/ProductForm";
import { connectDB } from "@/lib/db";
import { serializeCategory, serializeProduct } from "@/lib/services/catalog";
import { CategoryModel } from "@/models/Category";
import { ProductModel, type IProduct } from "@/models/Product";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Product",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();
  const [productDoc, categoryDocs] = await Promise.all([
    ProductModel.findById(id).lean(),
    CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean(),
  ]);

  if (!productDoc) {
    notFound();
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Catalog Management
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
          Edit Product
        </h1>
      </div>

      <ProductForm
        categories={categoryDocs.map((c) => serializeCategory(c))}
        initialProduct={serializeProduct(productDoc as IProduct)}
      />
    </div>
  );
}
