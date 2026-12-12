"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, Search, Truck } from "lucide-react";
import type { Order } from "@/types";

const STEPS = ["Processing", "Confirmed", "Shipped", "Out for Delivery", "Delivered"];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") || "DH-2026-1001");
  const [email, setEmail] = useState(searchParams.get("email") || "rohan@example.com");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const track = async (ord = orderNumber, em = email) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(ord.trim())}?email=${encodeURIComponent(em.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get("order")) {
      track(searchParams.get("order")!, searchParams.get("email") || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentStepIdx = order ? Math.max(0, STEPS.indexOf(order.status)) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Live Status</p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0D1117]">
          Track Your Dumboholic Order
        </h1>
        <p className="text-sm text-neutral-500">
          Enter your Order ID (e.g. <span className="font-mono">DH-2026-1001</span>) and email address.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          track();
        }}
        className="bg-white rounded-2xl border border-[#E5E2DC] p-6 grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order ID (DH-2026-1001)"
          className="h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm font-mono outline-none focus:border-amber-500"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-11 rounded-xl bg-[#0D1117] hover:bg-amber-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Search className="w-4 h-4" />
          {loading ? "Checking..." : "Track Order"}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F0EDE6]">
            <div>
              <p className="font-mono font-bold text-lg text-[#0D1117]">{order.order_number}</p>
              <p className="text-xs text-neutral-500">{order.tracking_note}</p>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              {order.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {STEPS.map((st, idx) => {
              const done = idx <= currentStepIdx;
              return (
                <div
                  key={st}
                  className={`p-3 rounded-xl border text-center space-y-1.5 ${
                    done ? "border-emerald-500 bg-emerald-50/50" : "border-[#E5E2DC] opacity-50"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                  ) : idx === 2 ? (
                    <Truck className="w-5 h-5 text-neutral-400 mx-auto" />
                  ) : (
                    <Package className="w-5 h-5 text-neutral-400 mx-auto" />
                  )}
                  <p className="text-xs font-bold text-[#0D1117]">{st}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto p-10">Loading tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
