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
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              filter === tab.key
                ? "bg-stone-900 text-white"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">SKU</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Threshold</th>
                <th className="px-5 py-3 font-medium">Available Units</th>
                <th className="px-5 py-3 font-medium text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((product) => {
                const status = getStockStatus(
                  product.stock,
                  product.lowStockThreshold
                );
                return (
                  <tr key={product.id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3.5 font-medium text-stone-950">
                      {product.name}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-stone-500">
                      {product.sku}
                    </td>
                    <td className="px-5 py-3.5">
                      {status === "in_stock" && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                          Healthy
                        </span>
                      )}
                      {status === "low_stock" && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200">
                          Low Stock
                        </span>
                      )}
                      {status === "out_of_stock" && (
                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800 border border-rose-200">
                          Out of Stock
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-500">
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
                        className="w-24 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={savingId === product.id}
                        onClick={() => handleSaveStock(product)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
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
                    className="px-5 py-10 text-center text-sm text-stone-500"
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
