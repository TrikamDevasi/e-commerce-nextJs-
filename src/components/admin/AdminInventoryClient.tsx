"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { getStockStatus } from "@/lib/format";
import type { ProductDTO } from "@/types/store";

export function AdminInventoryClient({
  initialProducts,
}: {
  initialProducts: ProductDTO[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [drafts, setDrafts] = useState<Record<string, number>>(() =>
    Object.fromEntries(initialProducts.map((p) => [p.id, p.stock]))
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = products.filter((p) => {
    const status = getStockStatus(p.stock, p.lowStockThreshold);
    if (filter === "low") return status === "low_stock";
    if (filter === "out") return status === "out_of_stock";
    return true;
  });

  async function handleSaveStock(product: ProductDTO) {
    const nextStock = drafts[product.id] ?? product.stock;
    setSavingId(product.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/inventory/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: nextStock }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to update stock");
        return;
      }
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? data.product : item))
      );
      setSavedId(product.id);
      setTimeout(() => setSavedId(null), 1500);
    } catch {
      setError("Network error while updating stock.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "All Inventory" },
            { key: "low", label: "Low Stock" },
            { key: "out", label: "Out of Stock" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-[4px] border px-3.5 py-1.5 text-xs cursor-pointer transition-colors ${
              filter === tab.key
                ? "border-[#FDFDFD] bg-[#FDFDFD] text-[#212121]"
                : "border-[#374151] bg-transparent text-[#A1A1AA] hover:border-[#FDFDFD] hover:text-[#FDFDFD]"
            }`}
          >
            {tab.label}
          </button>
        ))}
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
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3 font-normal">Threshold</th>
                <th className="px-5 py-3 font-normal">Available Units</th>
                <th className="px-5 py-3 font-normal text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#374151]">
              {filtered.map((product) => {
                const status = getStockStatus(
                  product.stock,
                  product.lowStockThreshold
                );
                return (
                  <tr key={product.id} className="hover:bg-[#1A1A1A]">
                    <td className="px-5 py-3.5 text-[#FDFDFD]">
                      {product.name}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#A1A1AA]">
                      {product.sku}
                    </td>
                    <td className="px-5 py-3.5">
                      {status === "in_stock" && (
                        <span className="rounded-[4px] border border-[#374151] px-2.5 py-0.5 text-xs text-[#FDFDFD]">
                          Healthy
                        </span>
                      )}
                      {status === "low_stock" && (
                        <span className="rounded-[4px] border border-[#9E9EFF]/60 px-2.5 py-0.5 text-xs text-[#9E9EFF]">
                          Low Stock
                        </span>
                      )}
                      {status === "out_of_stock" && (
                        <span className="rounded-[4px] border border-[#FF6B6B]/60 px-2.5 py-0.5 text-xs text-[#FF6B6B]">
                          Out of Stock
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#A1A1AA]">
                      &le; {product.lowStockThreshold}
                    </td>
                    <td className="px-5 py-3.5">
                      <input
                        type="number"
                        min={0}
                        aria-label={`Stock for ${product.name}`}
                        value={drafts[product.id] ?? product.stock}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [product.id]: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="ds-input w-24 text-sm"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={savingId === product.id}
                        onClick={() => handleSaveStock(product)}
                        className="btn-primary h-9 min-w-20 px-3 text-xs"
                      >
                        {savingId === product.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : savedId === product.id ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : null}
                        {savedId === product.id ? "Saved" : "Save"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm font-light text-[#A1A1AA]"
                  >
                    No products match this stock filter.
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
