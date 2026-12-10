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
    <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12 lg:items-start">
      <form onSubmit={handleCreate} className="lg:col-span-4 ds-card p-5 space-y-4">
        <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
          Add Department
        </h2>
        {error && (
          <p className="rounded-[4px] border border-[#FF6B6B] px-3 py-2 text-xs text-[#FF6B6B]">
            {error}
          </p>
        )}
        <div>
          <label className="block text-xs text-[#A1A1AA] mb-1.5">
            Category Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ceramics & Table"
            className="ds-input"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A1A1AA] mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short editorial description..."
            className="ds-textarea"
          />
        </div>
        <div>
          <label className="block text-xs text-[#A1A1AA] mb-1.5">
            Display Order
          </label>
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="ds-input"
          />
        </div>
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Create Category
        </button>
      </form>

      <div className="lg:col-span-8 overflow-hidden rounded-[8px] border border-[#374151] bg-[#212121]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#374151] bg-[#1A1A1A] text-xs text-[#A1A1AA]">
              <tr>
                <th className="px-5 py-3 font-normal">Name</th>
                <th className="px-5 py-3 font-normal">Slug</th>
                <th className="px-5 py-3 font-normal">Products</th>
                <th className="px-5 py-3 font-normal">Visibility</th>
                <th className="px-5 py-3 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#374151]">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#1A1A1A]">
                  <td className="px-5 py-3.5 text-[#FDFDFD]">{cat.name}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#A1A1AA]">
                    {cat.slug}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#FDFDFD]">
                    {cat.productCount ?? 0}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(cat)}
                      className={`rounded-[4px] border px-2.5 py-0.5 text-xs cursor-pointer ${
                        cat.isActive
                          ? "border-[#9E9EFF]/60 text-[#9E9EFF]"
                          : "border-[#374151] text-[#A1A1AA]"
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
                      className="rounded-[4px] p-1.5 text-[#A1A1AA] hover:text-[#FF6B6B] cursor-pointer"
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
