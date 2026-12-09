"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/store/StoreProviders";
import { formatCurrency, getStockStatus } from "@/lib/format";
import type { ProductDTO, ReviewDTO } from "@/types/store";

interface ProductDetailClientProps {
  product: ProductDTO;
  initialReviews: ReviewDTO[];
  isAuthenticated: boolean;
}

export function ProductDetailClient({
  product,
  initialReviews,
  isAuthenticated,
}: ProductDetailClientProps) {
  const { addItem, isWishlisted, toggleWishlist, hydrated } = useStore();
  const [selectedImage, setSelectedImage] = useState(
    product.images[0] ?? "/images/products/table-lamp.svg"
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const [ratingAverage, setRatingAverage] = useState(product.ratingAverage);
  const [reviewCount, setReviewCount] = useState(product.reviewCount);

  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const stockStatus = getStockStatus(product.stock, product.lowStockThreshold);
  const wishlisted = hydrated && isWishlisted(product.id);

  function handleAddToCart() {
    if (stockStatus === "out_of_stock") return;
    addItem(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        image: selectedImage,
        price: product.price,
        stock: product.stock,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setReviewError("");
    setReviewSubmitting(true);

    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error ?? "Unable to submit review");
        setReviewSubmitting(false);
        return;
      }

      setReviews((prev) => {
        const filtered = prev.filter((r) => r.id !== data.review.id);
        return [data.review, ...filtered];
      });
      setRatingAverage(data.ratingAverage);
      setReviewCount(data.reviewCount);
      setReviewTitle("");
      setReviewComment("");
    } catch {
      setReviewError("Network error while posting review.");
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <div className="space-y-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            {product.badge && (
              <span className="absolute left-4 top-4 rounded-md bg-stone-900 px-3 py-1 text-xs font-medium text-white">
                {product.badge}
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, index) => (
                <button
                  key={`${img}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border cursor-pointer ${
                    selectedImage === img
                      ? "border-stone-900 ring-2 ring-stone-900/20"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${index + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider text-stone-500">
              <Link
                href={`/categories/${product.categorySlug}`}
                className="font-medium text-amber-800 hover:text-amber-700"
              >
                {product.categoryName}
              </Link>
              <span className="font-mono text-[11px] text-stone-400">
                {product.sku}
              </span>
            </div>

            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-semibold text-stone-950">
                  {formatCurrency(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-sm text-stone-400 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>

              {reviewCount > 0 && (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 text-sm text-stone-700 hover:text-stone-950"
                >
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span className="font-medium">{ratingAverage.toFixed(1)}</span>
                  <span className="text-stone-500">({reviewCount} reviews)</span>
                </a>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-stone-700 sm:text-base">
            {product.description}
          </p>

          <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-stone-600">Availability</span>
              {stockStatus === "in_stock" && (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  In stock ({product.stock} ready to ship)
                </span>
              )}
              {stockStatus === "low_stock" && (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                  <span className="h-2 w-2 rounded-full bg-amber-600" />
                  Low stock ({product.stock} remaining)
                </span>
              )}
              {stockStatus === "out_of_stock" && (
                <span className="inline-flex items-center gap-1.5 font-medium text-rose-700">
                  <span className="h-2 w-2 rounded-full bg-rose-600" />
                  Currently out of stock
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="inline-flex items-center justify-between rounded-lg border border-stone-300 bg-stone-50 px-2 sm:w-32">
                <button
                  type="button"
                  disabled={quantity <= 1 || stockStatus === "out_of_stock"}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-stone-700 hover:text-stone-950 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-semibold text-stone-950">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={
                    quantity >= product.stock || stockStatus === "out_of_stock"
                  }
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-2.5 text-stone-700 hover:text-stone-950 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={stockStatus === "out_of_stock"}
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-medium text-white hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    {stockStatus === "out_of_stock" ? "Sold Out" : "Add to Cart"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Save to wishlist"
                }
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                  wishlisted
                    ? "border-amber-700 bg-amber-50 text-amber-900"
                    : "border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
                <span className="sm:hidden">Wishlist</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-lg border border-stone-200 bg-white p-3.5">
              <Truck className="mt-0.5 h-4 w-4 text-amber-800 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-stone-900">
                  Complimentary shipping
                </p>
                <p className="text-xs text-stone-500">
                  Free standard delivery on orders over $150.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-stone-200 bg-white p-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-amber-800 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-stone-900">
                  2-year craft warranty
                </p>
                <p className="text-xs text-stone-500">
                  30-day returns on unused objects.
                </p>
              </div>
            </div>
          </div>

          {product.specs.length > 0 && (
            <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
              <div className="border-b border-stone-200 bg-stone-50 px-4 py-2.5">
                <h2 className="font-display text-sm font-semibold text-stone-900">
                  Specifications
                </h2>
              </div>
              <dl className="divide-y divide-stone-100 text-sm">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-3 gap-3 px-4 py-2.5"
                  >
                    <dt className="font-medium text-stone-500">{spec.label}</dt>
                    <dd className="col-span-2 text-stone-900">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <section id="reviews" className="border-t border-stone-200 pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-stone-950">
              Customer Reviews
            </h2>
            <p className="text-sm text-stone-600">
              {reviewCount > 0
                ? `${ratingAverage.toFixed(1)} out of 5 average across ${reviewCount} verified customer reviews.`
                : "No written reviews yet. Share your experience with this object."}
            </p>

            {isAuthenticated ? (
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-xl border border-stone-200 bg-white p-5 space-y-4"
              >
                <h3 className="font-display text-base font-medium text-stone-950">
                  Write a review
                </h3>
                {reviewError && (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 border border-rose-200">
                    {reviewError}
                  </p>
                )}
                <div>
                  <label
                    htmlFor="review-rating"
                    className="block text-xs font-medium text-stone-700 mb-1"
                  >
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  >
                    <option value={5}>5 Stars — Exceptional</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Solid</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Needs Improvement</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="review-title"
                    className="block text-xs font-medium text-stone-700 mb-1"
                  >
                    Headline
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    required
                    minLength={3}
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Summarize your impression"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-medium text-stone-700 mb-1"
                  >
                    Review
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    minLength={8}
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tell others about build quality, finish, and daily use..."
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
                >
                  {reviewSubmitting ? "Publishing..." : "Submit Review"}
                </button>
              </form>
            ) : (
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="text-sm text-stone-600">
                  Sign in to share a review for {product.name}.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
                  className="mt-3 inline-flex rounded-lg border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-900 hover:bg-stone-50"
                >
                  Sign in to review
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                Be the first to review this product.
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-xl border border-stone-200 bg-white p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < rev.rating
                              ? "fill-amber-500 text-amber-500"
                              : "text-stone-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-stone-400">
                      {new Date(rev.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-medium text-stone-950">
                    {rev.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-700">
                    {rev.comment}
                  </p>
                  <p className="text-xs font-medium text-stone-500">
                    — {rev.userName}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
