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
    <div className="group bg-white rounded-3xl border border-[#E4E4E7] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl hover:border-neutral-300 hover:-translate-y-1">
      {/* Image Box */}
      <div className="relative aspect-square bg-gradient-to-b from-white via-white to-[#F4F4F6] overflow-hidden border-b border-[#F1F1F4]">
        <Link href={`/product/${product.slug}`} className="w-full h-full flex items-center justify-center p-3 sm:p-5">
          <img
            src={product.images[0] || "/images/whey-isolate.jpg"}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-108"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-col gap-1">
          {product.badge && (
            <span
              className={`px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-xs w-fit ${
                product.badge === "Bestseller"
                  ? "bg-[#0A0A0A] text-white"
                  : product.badge === "New"
                  ? "bg-emerald-600 text-white"
                  : "bg-red-600 text-white"
              }`}
            >
              {product.badge}
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-red-50 text-[9px] sm:text-[10px] font-extrabold text-red-600 border border-red-200 w-fit">
              SAVE {discountPct}%
            </span>
          )}
        </div>

        {/* Action Icons */}
        <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex flex-col gap-1.5">
          <button
            onClick={() => toggleWishlist(product.id)}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
              isWishlisted
                ? "bg-rose-500 text-white"
                : "bg-white/95 text-neutral-700 border border-[#E4E4E7] hover:bg-[#0A0A0A] hover:text-white"
            }`}
            aria-label="Toggle Wishlist"
          >
            <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>
          <button
            onClick={() => setQuickViewProduct(product)}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 text-neutral-700 border border-[#E4E4E7] hover:bg-[#0A0A0A] hover:text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            aria-label="Quick View"
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1 mb-1.5">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-red-600 truncate">
            {product.category_name || "Nutrition"}
          </span>
          <div className="flex items-center gap-0.5 text-[11px] sm:text-xs font-bold text-[#0A0A0A] shrink-0">
            <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="font-display font-bold text-sm sm:text-base text-[#0A0A0A] hover:text-red-600 transition-colors line-clamp-2 mb-1 sm:mb-1.5"
        >
          {product.name}
        </Link>

        <p className="hidden sm:block text-xs text-neutral-500 line-clamp-2 mb-4 flex-1">
          {product.short_description}
        </p>

        {/* Price & Pill CTA */}
        <div className="mt-auto pt-3 border-t border-[#F1F1F4] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="font-display font-extrabold text-base sm:text-lg text-[#0A0A0A] tabular-nums">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.original_price > product.price && (
              <span className="text-[11px] sm:text-xs text-neutral-400 line-through tabular-nums">
                ₹{product.original_price.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={product.stock <= 0}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0A0A0A] hover:bg-red-600 disabled:bg-neutral-300 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock > 0 ? "Add to Cart" : "Sold Out"}
          </button>
        </div>
      </div>
    </div>
  );
}
