"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, subtotal, updateCartQty, removeFromCart } = useStore();
  const freeShippingThreshold = 999;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-fade-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E2DC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <h2 className="font-display font-bold text-lg text-[#0D1117]">Your Cart</h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full hover:bg-[#F3F1EC] text-neutral-600"
            aria-label="Close Cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3 bg-[#FAF9F6] border-b border-[#E5E2DC]">
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-700 mb-1.5">
            <Truck className="w-4 h-4 text-emerald-600" />
            {remaining === 0 ? (
              <span className="text-emerald-700 font-semibold">
                You unlocked FREE Express Pan-India Shipping!
              </span>
            ) : (
              <span>
                Add <strong className="text-[#0D1117]">₹{remaining.toLocaleString("en-IN")}</strong> more for FREE shipping
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-[#E5E2DC] rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#F3F1EC] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7 text-neutral-400" />
              </div>
              <p className="font-display font-bold text-lg text-[#0D1117]">Your cart is empty</p>
              <p className="text-sm text-neutral-500">
                Explore our lab-tested whey isolates, pre-workouts & daily recovery stacks.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D1117] text-white text-sm font-semibold"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.product_id}-${item.variant}`}
                className="flex gap-4 pb-4 border-b border-[#F0EDE6]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-[#FAF9F6] border border-[#E5E2DC]"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="font-display font-bold text-sm text-[#0D1117] hover:text-amber-700 line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-neutral-500 mt-0.5">{item.variant}</p>
                  <p className="font-bold text-sm text-[#0D1117] mt-1 tabular-nums">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-[#E5E2DC] rounded-lg">
                      <button
                        onClick={() => updateCartQty(item.product_id, item.variant, item.quantity - 1)}
                        className="p-1.5 hover:bg-[#F3F1EC]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold tabular-nums">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.product_id, item.variant, item.quantity + 1)}
                        className="p-1.5 hover:bg-[#F3F1EC]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product_id, item.variant)}
                      className="text-neutral-400 hover:text-rose-600 p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#E5E2DC] bg-[#FAF9F6] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-display font-extrabold text-lg text-[#0D1117] tabular-nums">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <p className="text-xs text-neutral-500">
              Coupon codes & Razorpay UPI / Cards applied at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="py-3 rounded-xl border border-[#0D1117] text-center text-sm font-semibold text-[#0D1117] hover:bg-white transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="py-3 rounded-xl bg-[#0D1117] hover:bg-amber-600 text-white text-center text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
