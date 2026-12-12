"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const { cart, subtotal, updateCartQty, removeFromCart } = useStore();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [couponMsg, setCouponMsg] = useState("");

  const shipping = subtotal - discount >= 999 || subtotal === 0 ? 0 : 79;
  const total = Math.max(0, subtotal - discount + shipping);

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg("");
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "validate", code: coupon, subtotal }),
    });
    const data = await res.json();
    if (res.ok) {
      setDiscount(data.discount);
      setAppliedCode(data.code);
      setCouponMsg(`Applied ${data.code}: -₹${data.discount}`);
    } else {
      setDiscount(0);
      setAppliedCode("");
      setCouponMsg(data.error || "Invalid coupon");
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-white border border-[#E5E2DC] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-9 h-9 text-neutral-400" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-[#0D1117]">Your Cart is Empty</h1>
        <p className="text-neutral-500">
          Add whey protein, pre-workouts, or daily wellness stacks to get started.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#0D1117] text-white font-semibold text-sm hover:bg-amber-600 transition-colors"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display font-extrabold text-3xl text-[#0D1117] mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={`${item.product_id}-${item.variant}`}
              className="bg-white rounded-2xl border border-[#E5E2DC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover bg-[#FAF9F6] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    className="font-display font-bold text-sm sm:text-base text-[#0D1117] hover:text-amber-700 line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-neutral-500 mt-0.5">{item.variant}</p>
                  <p className="font-bold text-sm text-[#0D1117] mt-1.5 tabular-nums">
                    ₹{item.price.toLocaleString("en-IN")} each
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F0EDE6]">
                <div className="inline-flex items-center border border-[#E5E2DC] rounded-xl">
                  <button
                    onClick={() => updateCartQty(item.product_id, item.variant, item.quantity - 1)}
                    className="p-2 hover:bg-[#FAF9F6]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-sm font-bold tabular-nums">{item.quantity}</span>
                  <button
                    onClick={() => updateCartQty(item.product_id, item.variant, item.quantity + 1)}
                    className="p-2 hover:bg-[#FAF9F6]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <p className="font-display font-extrabold text-base text-[#0D1117] sm:w-24 text-right tabular-nums">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>

                  <button
                    onClick={() => removeFromCart(item.product_id, item.variant)}
                    className="p-2 text-neutral-400 hover:text-rose-600"
                    aria-label="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-5 h-fit">
          <h2 className="font-display font-bold text-xl text-[#0D1117]">Order Summary</h2>

          <form onSubmit={applyCoupon} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon (e.g. DUMBO10)"
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E5E2DC] text-xs font-mono uppercase outline-none focus:border-amber-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 h-10 rounded-xl bg-[#0D1117] text-white text-xs font-semibold hover:bg-amber-600 transition-colors"
            >
              Apply
            </button>
          </form>
          {couponMsg && (
            <p className={`text-xs font-medium ${appliedCode ? "text-emerald-700" : "text-rose-600"}`}>
              {couponMsg}
            </p>
          )}

          <div className="space-y-2.5 text-sm pt-2 border-t border-[#F0EDE6]">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-semibold tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedCode})</span>
                <span className="font-semibold tabular-nums">-₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-neutral-600">Shipping</span>
              <span className="font-semibold tabular-nums">
                {shipping === 0 ? <span className="text-emerald-700">FREE</span> : `₹${shipping}`}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E5E2DC] text-base font-display font-extrabold">
              <span>Total</span>
              <span className="tabular-nums">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <Link
            href={appliedCode ? `/checkout?coupon=${appliedCode}` : "/checkout"}
            className="w-full py-3.5 rounded-xl bg-[#0D1117] hover:bg-amber-600 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
