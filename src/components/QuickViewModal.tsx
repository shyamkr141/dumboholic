"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag, Star, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const [selectedVariant, setSelectedVariant] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariant(quickViewProduct.variants[0]?.name || "Standard");
      setQty(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const variantObj = quickViewProduct.variants.find((v) => v.name === selectedVariant);
  const activePrice = variantObj ? variantObj.price : quickViewProduct.price;
  const activeOrig = variantObj ? variantObj.original_price : quickViewProduct.original_price;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => setQuickViewProduct(null)}
      />
      <div className="relative bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl z-10 grid grid-cols-1 md:grid-cols-2 animate-fade-up">
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-[#0D1117] hover:text-white transition-colors"
          aria-label="Close Quick View"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-[#FAF9F6] p-4 sm:p-6 flex items-center justify-center">
          <img
            src={quickViewProduct.images[0] || "/images/whey-isolate.jpg"}
            alt={quickViewProduct.name}
            className="w-full max-w-[200px] sm:max-w-[280px] aspect-square object-cover rounded-2xl"
          />
        </div>

        <div className="p-5 sm:p-6 md:p-8 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 uppercase tracking-wider">
              <span>{quickViewProduct.category_name}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-neutral-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {quickViewProduct.rating.toFixed(1)} ({quickViewProduct.review_count})
              </span>
            </div>

            <h3 className="font-display font-extrabold text-2xl text-[#0D1117]">
              {quickViewProduct.name}
            </h3>
            <p className="text-sm text-neutral-600">{quickViewProduct.short_description}</p>

            <div className="flex items-baseline gap-2.5 pt-1">
              <span className="font-display font-extrabold text-2xl text-[#0D1117] tabular-nums">
                ₹{activePrice.toLocaleString("en-IN")}
              </span>
              {activeOrig > activePrice && (
                <span className="text-sm text-neutral-400 line-through tabular-nums">
                  ₹{activeOrig.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {quickViewProduct.variants.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Select Pack / Flavor
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.variants.map((v) => (
                    <button
                      key={v.name}
                      onClick={() => setSelectedVariant(v.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        selectedVariant === v.name
                          ? "border-[#0D1117] bg-[#0D1117] text-white"
                          : "border-[#E5E2DC] text-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ul className="space-y-1 pt-2">
              {quickViewProduct.features.slice(0, 3).map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-neutral-600">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E5E2DC]">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E5E2DC] rounded-xl">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-[#F3F1EC]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold tabular-nums">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="p-2.5 hover:bg-[#F3F1EC]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  addToCart(quickViewProduct, selectedVariant, qty);
                  setQuickViewProduct(null);
                }}
                className="flex-1 py-3 rounded-xl bg-[#0D1117] hover:bg-amber-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>
            </div>
            <Link
              href={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-semibold text-amber-700 hover:underline"
            >
              View Full Product Specifications →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
