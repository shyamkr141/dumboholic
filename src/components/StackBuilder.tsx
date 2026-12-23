"use client";

import React, { useState } from "react";
import { Check, Plus, ShoppingBag, Sparkles, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";

export function StackBuilder({ products }: { products: Product[] }) {
  const { addToCart, showToast } = useStore();
  const [selected, setSelected] = useState<Product[]>(() => products.slice(0, 3));

  const toggleProduct = (product: Product) => {
    const exists = selected.some((p) => p.id === product.id);
    if (exists) {
      setSelected((prev) => prev.filter((p) => p.id !== product.id));
    } else if (selected.length < 3) {
      setSelected((prev) => [...prev, product]);
    } else {
      setSelected((prev) => [...prev.slice(1), product]);
    }
  };

  const totalRaw = selected.reduce((sum, p) => sum + p.price, 0);
  const stackDiscount = selected.length === 3 ? Math.round(totalRaw * 0.1) : 0;
  const finalPrice = totalRaw - stackDiscount;

  const handleAddStack = () => {
    if (selected.length === 0) return;
    selected.forEach((p) => addToCart(p));
    showToast(
      selected.length === 3
        ? "3-Item Stack added! Use code DUMBO10 at checkout for 10% OFF."
        : "Selected items added to cart!"
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-white border border-[#E4E4E7] p-5 sm:p-8 lg:p-10 shadow-sm space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Build Your Own Stack
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              Pick Any 3 Supplements & Save 10%
            </h2>
            <p className="text-sm text-neutral-500">
              Mix & match Protein, Creatine, Pre-Workout & Shakers for your daily routine.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#F8F8FA] px-4 py-3 rounded-2xl border border-[#E4E4E7]">
            <div>
              <p className="text-[11px] font-semibold text-neutral-500 uppercase">Stack Total</p>
              <div className="flex items-baseline gap-2">
                <span className="font-display font-extrabold text-xl text-[#0A0A0A] tabular-nums">
                  ₹{finalPrice.toLocaleString("en-IN")}
                </span>
                {stackDiscount > 0 && (
                  <span className="text-xs text-neutral-400 line-through tabular-nums">
                    ₹{totalRaw.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddStack}
              disabled={selected.length === 0}
              className="px-5 py-2.5 rounded-full bg-red-600 hover:bg-[#0A0A0A] disabled:bg-neutral-300 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              Add Stack ({selected.length}/3)
            </button>
          </div>
        </div>

        {/* Selected 3 Slots Preview */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {[0, 1, 2].map((slotIdx) => {
            const item = selected[slotIdx];
            return (
              <div
                key={slotIdx}
                className={`rounded-2xl border p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-3 transition-all ${
                  item
                    ? "border-red-500/50 bg-red-50/40"
                    : "border-dashed border-neutral-300 bg-[#F8F8FA]"
                }`}
              >
                {item ? (
                  <>
                    <img
                      src={item.images[0] || "/images/whey-isolate.jpg"}
                      alt={item.name}
                      className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl object-contain bg-white border border-[#E4E4E7] p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-[11px] sm:text-sm text-[#0A0A0A] line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-[10px] sm:text-xs font-bold text-red-600 tabular-nums">
                        ₹{item.price.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleProduct(item)}
                      className="p-1 rounded-full hover:bg-white text-neutral-500 hover:text-red-600 shrink-0"
                      aria-label="Remove from stack"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="w-full py-2 text-center text-[11px] sm:text-xs font-medium text-neutral-400">
                    Slot {slotIdx + 1} • Pick below
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selectable Catalog Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {products.slice(0, 6).map((p) => {
            const isPicked = selected.some((s) => s.id === p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleProduct(p)}
                className={`text-left rounded-2xl border p-3 transition-all flex flex-col gap-2 cursor-pointer ${
                  isPicked
                    ? "border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-md"
                    : "border-[#E4E4E7] bg-[#F8F8FA] hover:border-red-400 text-[#0A0A0A]"
                }`}
              >
                <div className="aspect-square rounded-xl bg-gradient-to-b from-white to-[#F4F4F6] p-2.5 flex items-center justify-center overflow-hidden">
                  <img
                    src={p.images[0] || "/images/whey-isolate.jpg"}
                    alt={p.name}
                    className="w-full h-full object-contain drop-shadow-sm"
                  />
                </div>
                <p className="font-display font-bold text-xs line-clamp-2 flex-1">{p.name}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-extrabold tabular-nums">
                    ₹{p.price.toLocaleString("en-IN")}
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      isPicked ? "bg-red-600 text-white" : "bg-white text-[#0A0A0A] border border-[#E4E4E7]"
                    }`}
                  >
                    {isPicked ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
