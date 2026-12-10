import type { Metadata } from "next";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import { connectDB } from "@/lib/db";
import { ensureCatalogSeeded } from "@/lib/seed";
import { serializeProduct } from "@/lib/services/catalog";
import { ProductModel, type IProduct } from "@/models/Product";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Products",
};

export default async function AdminProductsPage() {
  await connectDB();
  await ensureCatalogSeeded();
  const docs = await ProductModel.find().sort({ createdAt: -1 }).lean();
  const products = docs.map((d) => serializeProduct(d as IProduct));

  return (
    <div className="space-y-[30px]">
      <div className="border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
          Products
        </h1>
      </div>

      <AdminProductsClient initialProducts={products} />
    </div>
  );
}
