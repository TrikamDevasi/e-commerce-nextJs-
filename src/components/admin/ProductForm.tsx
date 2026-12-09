"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/types/store";

const PRESET_IMAGES = [
  "/images/products/table-lamp.svg",
  "/images/products/pourover-kettle.svg",
  "/images/products/walnut-stand.svg",
  "/images/products/stoneware-mugs.svg",
  "/images/products/linen-throw.svg",
  "/images/products/leather-folio.svg",
  "/images/products/desk-clock.svg",
  "/images/products/glass-carafe.svg",
  "/images/products/mech-keyboard.svg",
  "/images/products/canvas-tote.svg",
  "/images/products/cast-skillet.svg",
  "/images/products/merino-beanie.svg",
];

interface ProductFormProps {
  categories: CategoryDTO[];
  initialProduct?: ProductDTO;
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialProduct?.compareAtPrice ? String(initialProduct.compareAtPrice) : ""
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId ?? categories[0]?.id ?? ""
  );
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.images[0] ?? PRESET_IMAGES[0]
  );
  const [stock, setStock] = useState(
    initialProduct ? String(initialProduct.stock) : "10"
  );
  const [lowStockThreshold, setLowStockThreshold] = useState(
    initialProduct ? String(initialProduct.lowStockThreshold) : "5"
  );
  const [badge, setBadge] = useState<"" | "New" | "Bestseller" | "Limited">(
    initialProduct?.badge ?? ""
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.isFeatured ?? false
  );
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);
  const [specs, setSpecs] = useState(
    initialProduct?.specs.length
      ? initialProduct.specs
      : [{ label: "Material", value: "" }]
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const cleanSpecs = specs.filter(
      (s) => s.label.trim() !== "" && s.value.trim() !== ""
    );

    const payload = {
      name,
      slug: slug.trim() || undefined,
      sku,
      description,
      price: Number(price),
      compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice) : null,
      categoryId,
      images: [imageUrl.trim()],
      stock: Number(stock),
      lowStockThreshold: Number(lowStockThreshold),
      badge,
      isFeatured,
      isActive,
      specs: cleanSpecs,
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct?.id}`
        : "/api/admin/products";
      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save product");
        setSaving(false);
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 space-y-6"
    >
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Product Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            URL Slug (optional)
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="auto-generated-from-name"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            SKU
          </label>
          <input
            type="text"
            required
            value={sku}
            onChange={(e) => setSku(e.target.value.toUpperCase())}
            placeholder="KM-WRK-013"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Category
          </label>
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Badge
          </label>
          <select
            value={badge}
            onChange={(e) =>
              setBadge(
                e.target.value as "" | "New" | "Bestseller" | "Limited"
              )
            }
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          >
            <option value="">None</option>
            <option value="New">New</option>
            <option value="Bestseller">Bestseller</option>
            <option value="Limited">Limited</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Price ($)
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Compare-at Price ($)
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
            placeholder="Optional original price"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Stock Quantity
          </label>
          <input
            type="number"
            min="0"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Low Stock Threshold
          </label>
          <input
            type="number"
            min="0"
            required
            value={lowStockThreshold}
            onChange={(e) => setLowStockThreshold(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Primary Image Path or HTTPS URL
          </label>
          <input
            type="text"
            required
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESET_IMAGES.map((img) => (
              <button
                key={img}
                type="button"
                onClick={() => setImageUrl(img)}
                className={`rounded border px-2 py-1 text-[11px] cursor-pointer ${
                  imageUrl === img
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                }`}
              >
                {img.split("/").pop()?.replace(".svg", "")}
              </button>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-stone-700 mb-1.5">
            Description
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-stone-200 pt-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-stone-900">
            Product Specifications
          </h3>
          <button
            type="button"
            onClick={() => setSpecs((prev) => [...prev, { label: "", value: "" }])}
            className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Spec
          </button>
        </div>
        <div className="space-y-2">
          {specs.map((spec, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                placeholder="Label (e.g. Material)"
                value={spec.label}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((item, idx) =>
                      idx === index ? { ...item, label: e.target.value } : item
                    )
                  )
                }
                className="w-1/3 rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Value (e.g. Solid Walnut)"
                value={spec.value}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((item, idx) =>
                      idx === index ? { ...item, value: e.target.value } : item
                    )
                  )
                }
                className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setSpecs((prev) => prev.filter((_, idx) => idx !== index))
                }
                aria-label="Remove spec"
                className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-6 border-t border-stone-200 pt-5">
        <label className="inline-flex items-center gap-2 text-sm text-stone-800 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 accent-stone-900"
          />
          Featured on Homepage
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-stone-800 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 accent-stone-900"
          />
          Visible in Storefront
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEditing ? "Save Changes" : "Create Product"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
