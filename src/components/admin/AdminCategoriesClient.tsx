"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import type { CategoryDTO } from "@/types/store";

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: CategoryDTO[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          displayOrder: Number(displayOrder) || 0,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to create category");
        return;
      }
      setCategories((prev) => [...prev, data.category]);
      setName("");
      setDescription("");
      setDisplayOrder("0");
    } catch {
      setError("Network error while creating category.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(cat: CategoryDTO) {
    setError("");
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image: cat.image,
        displayOrder: cat.displayOrder,
        isActive: !cat.isActive,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Unable to update category");
      return;
    }
    setCategories((prev) =>
      prev.map((item) => (item.id === cat.id ? data.category : item))
    );
  }

  async function handleDelete(cat: CategoryDTO) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError("");
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Unable to delete category");
      return;
    }
    setCategories((prev) => prev.filter((item) => item.id !== cat.id));
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <form
        onSubmit={handleCreate}
        className="lg:col-span-4 rounded-xl border border-stone-200 bg-white p-5 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-stone-950">
          Add Department
        </h2>
        {error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {error}
          </p>
        )}
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">
            Category Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ceramics & Table"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short editorial description..."
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1">
            Display Order
          </label>
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Create Category
        </button>
      </form>

      <div className="lg:col-span-8 overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Slug</th>
                <th className="px-5 py-3 font-medium">Products</th>
                <th className="px-5 py-3 font-medium">Visibility</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-stone-50/70">
                  <td className="px-5 py-3.5 font-medium text-stone-950">
                    {cat.name}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-stone-500">
                    {cat.slug}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-stone-700">
                    {cat.productCount ?? 0}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(cat)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium cursor-pointer ${
                        cat.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-stone-100 text-stone-600 border border-stone-200"
                      }`}
                    >
                      {cat.isActive ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="rounded-md p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
