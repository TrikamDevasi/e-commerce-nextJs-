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
    <div className="space-y-[72px]">
      <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-[8px] border border-[#374151] bg-[#1A1A1A]">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            {product.badge && (
              <span className="absolute left-4 top-4 rounded-[4px] border border-[#374151] bg-[#212121] px-2.5 py-1 text-xs text-[#FDFDFD]">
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
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-[4px] border cursor-pointer ${
                    selectedImage === img
                      ? "border-[#9E9EFF]"
                      : "border-[#374151] hover:border-[#FDFDFD]"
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
            <div className="flex items-center justify-between gap-2 text-xs">
              <Link
                href={`/categories/${product.categorySlug}`}
                className="text-[#9E9EFF] hover:underline"
              >
                {product.categoryName}
              </Link>
              <span className="font-mono text-[#A1A1AA]">{product.sku}</span>
            </div>

            <h1 className="mt-2 font-display text-[32px] sm:text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-black text-[#FDFDFD]">
                  {formatCurrency(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="font-mono text-sm text-[#A1A1AA] line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>

              {reviewCount > 0 && (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 text-sm text-[#A1A1AA] hover:text-[#FDFDFD]"
                >
                  <Star className="h-4 w-4 fill-[#9E9EFF] text-[#9E9EFF]" />
                  <span className="font-mono text-[#FDFDFD]">
                    {ratingAverage.toFixed(1)}
                  </span>
                  <span>({reviewCount} reviews)</span>
                </a>
              )}
            </div>
          </div>

          <p className="text-[16px] font-light leading-[1.5] text-[#A1A1AA]">
            {product.description}
          </p>

          <div className="ds-card space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A1A1AA]">Availability</span>
              {stockStatus === "in_stock" && (
                <span className="text-[#FDFDFD]">
                  In stock ({product.stock} ready)
                </span>
              )}
              {stockStatus === "low_stock" && (
                <span className="text-[#9E9EFF]">
                  Low stock ({product.stock} remaining)
                </span>
              )}
              {stockStatus === "out_of_stock" && (
                <span className="text-[#FF6B6B]">Currently sold out</span>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="inline-flex h-10 items-center justify-between rounded-[4px] border border-[#374151] bg-[#212121] px-2 sm:w-32">
                <button
                  type="button"
                  disabled={quantity <= 1 || stockStatus === "out_of_stock"}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#A1A1AA] hover:text-[#FDFDFD] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono text-sm text-[#FDFDFD]">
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
                  className="p-2 text-[#A1A1AA] hover:text-[#FDFDFD] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={stockStatus === "out_of_stock"}
                onClick={handleAddToCart}
                className="btn-primary flex-1"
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
                className={`btn-secondary min-w-0 px-3 ${
                  wishlisted ? "border-[#9E9EFF] text-[#9E9EFF]" : ""
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
                <span className="sm:hidden">Wishlist</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-[8px] border border-[#374151] p-4">
              <Truck className="mt-0.5 h-4 w-4 text-[#9E9EFF] shrink-0" />
              <div>
                <p className="text-xs font-medium text-[#FDFDFD]">
                  Complimentary shipping
                </p>
                <p className="mt-0.5 text-xs font-light text-[#A1A1AA]">
                  Free delivery on orders over $150.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-[8px] border border-[#374151] p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-[#9E9EFF] shrink-0" />
              <div>
                <p className="text-xs font-medium text-[#FDFDFD]">
                  2-year warranty
                </p>
                <p className="mt-0.5 text-xs font-light text-[#A1A1AA]">
                  30-day returns on unused objects.
                </p>
              </div>
            </div>
          </div>

          {product.specs.length > 0 && (
            <div className="rounded-[8px] border border-[#374151] overflow-hidden">
              <div className="border-b border-[#374151] bg-[#1A1A1A] px-4 py-2.5">
                <h2 className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
                  Specifications
                </h2>
              </div>
              <dl className="divide-y divide-[#374151] text-sm">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-3 gap-3 px-4 py-3"
                  >
                    <dt className="text-[#A1A1AA]">{spec.label}</dt>
                    <dd className="col-span-2 font-light text-[#FDFDFD]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <section id="reviews" className="border-t border-[#374151] pt-[50px]">
        <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-[32px] font-black leading-[1.1] text-[#FDFDFD]">
              Customer Reviews
            </h2>
            <p className="text-sm font-light text-[#A1A1AA]">
              {reviewCount > 0
                ? `${ratingAverage.toFixed(1)} out of 5 across ${reviewCount} customer reviews.`
                : "No written reviews yet."}
            </p>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="ds-card space-y-4">
                <h3 className="text-base font-medium text-[#FDFDFD]">
                  Write a review
                </h3>
                {reviewError && (
                  <p className="rounded-[4px] border border-[#FF6B6B] px-3 py-2 text-xs text-[#FF6B6B]">
                    {reviewError}
                  </p>
                )}
                <div>
                  <label
                    htmlFor="review-rating"
                    className="block text-xs text-[#A1A1AA] mb-1.5"
                  >
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="ds-input"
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
                    className="block text-xs text-[#A1A1AA] mb-1.5"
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
                    className="ds-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-xs text-[#A1A1AA] mb-1.5"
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
                    placeholder="Notes on build quality, finish, and daily use..."
                    className="ds-textarea"
                  />
                </div>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="btn-primary"
                >
                  {reviewSubmitting ? "Publishing..." : "Submit Review"}
                </button>
              </form>
            ) : (
              <div className="ds-card space-y-3">
                <p className="text-sm font-light text-[#A1A1AA]">
                  Sign in to share a review for {product.name}.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
                  className="btn-secondary"
                >
                  Sign in to review
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="ds-card p-8 text-center text-sm font-light text-[#A1A1AA]">
                Be the first to review this product.
              </div>
            ) : (
              reviews.map((rev) => (
                <article key={rev.id} className="ds-card space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < rev.rating
                              ? "fill-[#9E9EFF] text-[#9E9EFF]"
                              : "text-[#374151]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-xs text-[#A1A1AA]">
                      {new Date(rev.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="text-base font-medium text-[#FDFDFD]">
                    {rev.title}
                  </h3>
                  <p className="text-sm font-light leading-relaxed text-[#A1A1AA]">
                    {rev.comment}
                  </p>
                  <p className="text-xs text-[#FDFDFD]">{rev.userName}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
