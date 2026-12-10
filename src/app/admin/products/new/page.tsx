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
    <div className="max-w-4xl space-y-[30px]">
      <div className="border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
          Add New Product
        </h1>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
