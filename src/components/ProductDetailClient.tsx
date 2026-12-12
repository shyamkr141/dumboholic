"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import type { Product, Review } from "@/types";

export function ProductDetailClient({
  product,
  initialReviews,
  relatedProducts,
}: {
  product: Product;
  initialReviews: Review[];
  relatedProducts: Product[];
}) {
  const { addToCart, wishlistIds, toggleWishlist, user, showToast } = useStore();
  const router = useRouter();

  const [activeImage, setActiveImage] = useState(product.images[0] || "/images/whey-isolate.jpg");
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0]?.name || "Standard"
  );
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  // Review form state
  const [revName, setRevName] = useState(user?.name || "");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const variantObj = product.variants.find((v) => v.name === selectedVariant);
  const activePrice = variantObj ? variantObj.price : product.price;
  const activeOrig = variantObj ? variantObj.original_price : product.original_price;
  const discountPct =
    activeOrig > activePrice ? Math.round(((activeOrig - activePrice) / activeOrig) * 100) : 0;
  const isWishlisted = wishlistIds.includes(product.id);

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, qty);
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          author_name: revName || user?.name || "Verified Buyer",
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      if (res.ok) {
        setReviews((prev) => [
          {
            id: Date.now(),
            product_id: product.id,
            user_id: user?.id ?? null,
            author_name: revName || user?.name || "Verified Buyer",
            rating: revRating,
            title: revTitle,
            comment: revComment,
            verified: 1,
            status: "approved",
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setRevTitle("");
        setRevComment("");
        showToast("Thank you! Your review has been published.");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb */}
      <nav className="text-xs text-neutral-500 flex items-center gap-2">
        <Link href="/" className="hover:text-[#0D1117]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#0D1117]">Shop</Link>
        {product.category_slug && (
          <>
            <span>/</span>
            <Link href={`/shop?category=${product.category_slug}`} className="hover:text-[#0D1117]">
              {product.category_name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#0D1117] font-semibold">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl bg-white border border-[#E5E2DC] overflow-hidden flex items-center justify-center">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImage === img ? "border-[#0D1117] scale-105" : "border-[#E5E2DC] opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Buy Box */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                {product.category_name}
              </span>
              <span className="text-xs font-mono text-neutral-400">SKU: {product.sku}</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0D1117]">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-neutral-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-[#0D1117]">{product.rating.toFixed(1)}</span>
              <a href="#reviews" className="text-sm text-neutral-500 hover:underline">
                ({reviews.length || product.review_count} verified reviews)
              </a>
            </div>
          </div>

          {/* Pricing */}
          <div className="p-5 rounded-2xl bg-white border border-[#E5E2DC] space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-display font-extrabold text-3xl text-[#0D1117] tabular-nums">
                ₹{activePrice.toLocaleString("en-IN")}
              </span>
              {activeOrig > activePrice && (
                <>
                  <span className="text-base text-neutral-400 line-through tabular-nums">
                    ₹{activeOrig.toLocaleString("en-IN")}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-neutral-500">Inclusive of all taxes • Free shipping above ₹999</p>
          </div>

          <p className="text-sm text-neutral-700 leading-relaxed">{product.description}</p>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Choose Pack / Flavor
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.name}
                    onClick={() => setSelectedVariant(v.name)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      selectedVariant === v.name
                        ? "border-[#0D1117] bg-[#0D1117] text-white shadow-sm"
                        : "border-[#E5E2DC] bg-white text-neutral-700 hover:border-neutral-400"
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qty + Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center bg-white border border-[#E5E2DC] rounded-xl h-12">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 h-full hover:bg-[#FAF9F6] rounded-l-xl"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold tabular-nums">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3.5 h-full hover:bg-[#FAF9F6] rounded-r-xl"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`h-12 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                  isWishlisted
                    ? "bg-rose-50 border-rose-300 text-rose-600"
                    : "bg-white border-[#E5E2DC] text-neutral-700 hover:border-[#0D1117]"
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
                <span>{isWishlisted ? "Saved" : "Save"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => addToCart(product, selectedVariant, qty)}
                disabled={product.stock <= 0}
                className="h-12 px-4 rounded-xl bg-[#0D1117] hover:bg-neutral-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="h-12 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0D1117] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                Buy Now
              </button>
            </div>
          </div>

          {/* Shipping & Return Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#E5E2DC]">
            <div className="flex items-center gap-2.5 text-xs text-neutral-600">
              <Truck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Dispatches within 24 hrs</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-neutral-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>100% NABL Lab Tested</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-neutral-600">
              <RotateCcw className="w-4 h-4 text-amber-600 shrink-0" />
              <span>7-Day Easy Replacement</span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Features & Specifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 sm:p-8 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#0D1117]">Key Features & Benefits</h2>
          <ul className="space-y-3">
            {product.features.map((f) => (
              <li key={f} className="flex items-start gap-3 text-sm text-neutral-700">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 sm:p-8 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#0D1117]">Product Specifications</h2>
          <div className="divide-y divide-[#F0EDE6]">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="py-3 flex items-center justify-between text-sm">
                <span className="text-neutral-500">{k}</span>
                <span className="font-semibold text-[#0D1117]">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section id="reviews" className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4 h-fit">
          <h2 className="font-display font-bold text-xl text-[#0D1117]">Write a Review</h2>
          <form onSubmit={handleReviewSubmit} className="space-y-3">
            {!user && (
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name"
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
              />
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-500">Rating:</span>
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRevRating(r)}
                  className="p-0.5"
                >
                  <Star
                    className={`w-5 h-5 ${
                      r <= revRating ? "fill-amber-400 text-amber-400" : "text-neutral-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full h-10 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
            />
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share your experience with mixability, taste, and results..."
              className="w-full p-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 rounded-xl bg-[#0D1117] hover:bg-amber-600 text-white text-sm font-semibold transition-colors"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#0D1117]">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E2DC] p-8 text-sm text-neutral-500">
              No reviews yet. Be the first to review {product.name}!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs text-emerald-700 font-semibold">Verified Buyer</span>
                </div>
                <h3 className="font-display font-bold text-base text-[#0D1117]">{rev.title}</h3>
                <p className="text-sm text-neutral-600">{rev.comment}</p>
                <p className="text-xs text-neutral-400 pt-1">By {rev.author_name}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-4">
          <h2 className="font-display font-extrabold text-2xl text-[#0D1117]">
            Frequently Stacked Together
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
