import type { Metadata } from "next";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";
import { connectDB } from "@/lib/db";
import { ensureCatalogSeeded } from "@/lib/seed";
import { serializeProduct } from "@/lib/services/catalog";
import { ProductModel, type IProduct } from "@/models/Product";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Inventory",
};

export default async function AdminInventoryPage() {
  await connectDB();
  await ensureCatalogSeeded();
  const docs = await ProductModel.find().sort({ stock: 1, name: 1 }).lean();
  const products = docs.map((d) => serializeProduct(d as IProduct));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Stock Control
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
          Inventory
        </h1>
      </div>

      <AdminInventoryClient initialProducts={products} />
    </div>
  );
}
