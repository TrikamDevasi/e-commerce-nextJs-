"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Edit, Plus, Search, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import type { ProductDTO } from "@/types/store";

export function AdminProductsClient({
  initialProducts,
}: {
  initialProducts: ProductDTO[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q)
    );
  });

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Unable to delete product");
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setError("Network error while deleting product.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, SKU, or department..."
            className="ds-input pl-10"
          />
        </div>

        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          New Product
        </Link>
      </div>

      {error && (
        <div className="rounded-[4px] border border-[#FF6B6B] px-4 py-3 text-sm text-[#FF6B6B]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-[8px] border border-[#374151] bg-[#212121]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#374151] bg-[#1A1A1A] text-xs text-[#A1A1AA]">
              <tr>
                <th className="px-5 py-3 font-normal">Product</th>
                <th className="px-5 py-3 font-normal">SKU</th>
                <th className="px-5 py-3 font-normal">Category</th>
                <th className="px-5 py-3 font-normal">Price</th>
                <th className="px-5 py-3 font-normal">Stock</th>
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#374151]">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[#1A1A1A]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[4px] border border-[#374151] bg-[#1A1A1A]">
                        <Image
                          src={product.images[0] ?? "/images/products/table-lamp.svg"}
                          alt={product.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <span className="text-[#FDFDFD]">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#A1A1AA]">
                    {product.sku}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#A1A1AA]">
                    {product.categoryName}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#FDFDFD]">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#FDFDFD]">
                    {product.stock}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-[4px] border px-2.5 py-0.5 text-xs ${
                        product.isActive
                          ? "border-[#9E9EFF]/60 text-[#9E9EFF]"
                          : "border-[#374151] text-[#A1A1AA]"
                      }`}
                    >
                      {product.isActive ? "Active" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        aria-label={`Edit ${product.name}`}
                        className="rounded-[4px] p-1.5 text-[#A1A1AA] hover:text-[#FDFDFD]"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => handleDelete(product.id, product.name)}
                        aria-label={`Delete ${product.name}`}
                        className="rounded-[4px] p-1.5 text-[#A1A1AA] hover:text-[#FF6B6B] cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm font-light text-[#A1A1AA]"
                  >
                    No products match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
