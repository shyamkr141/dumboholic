"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlistIds, toggleWishlist, setQuickViewProduct } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);
  const discountPct =
    product.original_price > product.price
      ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
      : 0;

  return (
    <div className="group bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      {/* Image Box */}
      <div className="relative aspect-square bg-[#FAF9F6] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0] || "/images/whey-isolate.jpg"}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm ${
                product.badge === "Bestseller"
                  ? "bg-[#0D1117] text-amber-400"
                  : product.badge === "New"
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-[#0D1117]"
              }`}
            >
              {product.badge}
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-white/90 backdrop-blur text-[11px] font-bold text-emerald-700 border border-emerald-200 w-fit">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Hover Action Icons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={() => toggleWishlist(product.id)}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-colors ${
              isWishlisted
                ? "bg-rose-500 text-white"
                : "bg-white/90 text-neutral-700 hover:bg-[#0D1117] hover:text-white"
            }`}
            aria-label="Toggle Wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>
          <button
            onClick={() => setQuickViewProduct(product)}
            className="w-9 h-9 rounded-full bg-white/90 text-neutral-700 hover:bg-[#0D1117] hover:text-white flex items-center justify-center shadow-sm transition-colors"
            aria-label="Quick View"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
            {product.category_name || "Nutrition"}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold text-neutral-700">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-neutral-400 font-normal">({product.review_count})</span>
          </div>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="font-display font-bold text-base text-[#0D1117] hover:text-amber-700 transition-colors line-clamp-2 mb-1.5"
        >
          {product.name}
        </Link>

        <p className="text-xs text-neutral-500 line-clamp-2 mb-3 flex-1">
          {product.short_description}
        </p>

        {/* Price & CTA */}
        <div className="pt-3 border-t border-[#F0EDE6] flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-lg text-[#0D1117] tabular-nums">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.original_price > product.price && (
                <span className="text-xs text-neutral-400 line-through tabular-nums">
                  ₹{product.original_price.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={product.stock <= 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1117] hover:bg-amber-600 disabled:bg-neutral-300 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock > 0 ? "Add" : "Sold Out"}
          </button>
        </div>
      </div>
    </div>
  );
}
