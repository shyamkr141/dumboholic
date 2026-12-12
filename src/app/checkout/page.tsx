"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

function CheckoutContent() {
  const { cart, subtotal, user, clearCart, showToast } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");

  const [coupon, setCoupon] = useState(searchParams.get("coupon") || "");
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [couponError, setCouponError] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Razorpay Sandbox Modal state
  const [rzpModal, setRzpModal] = useState<{
    orderNumber: string;
    rzpOrderId: string;
    amount: number;
  } | null>(null);
  const [rzpChannel, setRzpChannel] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState("athlete@okaxis");
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
      fetch("/api/addresses")
        .then((r) => r.json())
        .then((d) => {
          const def = d.addresses?.[0];
          if (def) {
            setLine1((p) => p || def.line1);
            setLine2((p) => p || def.line2 || "");
            setCity((p) => p || def.city);
            setStateName((p) => p || def.state);
            setPincode((p) => p || def.pincode);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (searchParams.get("coupon") && subtotal > 0 && !appliedCode) {
      validateCoupon(searchParams.get("coupon") || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const validateCoupon = async (codeToTry: string) => {
    setCouponError("");
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "validate", code: codeToTry, subtotal }),
    });
    const data = await res.json();
    if (res.ok) {
      setDiscount(data.discount);
      setAppliedCode(data.code);
      showToast(`Coupon ${data.code} applied!`);
    } else {
      setDiscount(0);
      setAppliedCode("");
      setCouponError(data.error || "Invalid coupon");
    }
  };

  const shipping = subtotal - discount >= 999 || subtotal === 0 ? 0 : 79;
  const total = Math.max(0, subtotal - discount + shipping);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (cart.length === 0) return;

    if (!/^\d{6}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    setLoading(true);
    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          shipping_address: {
            full_name: name,
            phone,
            line1,
            line2,
            city,
            state: stateName,
            pincode,
          },
          items: cart,
          coupon_code: appliedCode || null,
          payment_method: paymentMethod,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || "Could not create order.");
        setLoading(false);
        return;
      }

      const orderNumber = orderData.order.order_number;

      if (paymentMethod === "cod") {
        clearCart();
        router.push(`/order-confirmation/${orderNumber}`);
        return;
      }

      // Initialize Razorpay Order
      const rzpRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_number: orderNumber }),
      });
      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) {
        setError(rzpData.error || "Razorpay initialization failed.");
        setLoading(false);
        return;
      }

      if (rzpData.mode === "live" && typeof window !== "undefined") {
        // Load live Razorpay Checkout.js
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
          const Razorpay = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
          const rzp = new Razorpay({
            key: rzpData.key_id,
            amount: rzpData.amount,
            currency: "INR",
            name: "Dumboholic Nutrition",
            description: `Order ${orderNumber}`,
            order_id: rzpData.razorpay_order_id,
            prefill: { name, email, contact: phone },
            handler: async (resp: Record<string, string>) => {
              await fetch("/api/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  order_number: orderNumber,
                  mode: "live",
                  ...resp,
                }),
              });
              clearCart();
              router.push(`/order-confirmation/${orderNumber}`);
            },
          });
          rzp.open();
          setLoading(false);
        };
        document.body.appendChild(script);
        return;
      }

      // Open Integrated Razorpay Sandbox Checkout Modal
      setRzpModal({
        orderNumber,
        rzpOrderId: rzpData.razorpay_order_id,
        amount: rzpData.amount,
      });
      setLoading(false);
    } catch {
      setError("Network error while placing order.");
      setLoading(false);
    }
  };

  const handleConfirmSandboxPayment = async () => {
    if (!rzpModal) return;
    setVerifyingPayment(true);
    try {
      const res = await fetch("/api/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_number: rzpModal.orderNumber,
          razorpay_order_id: rzpModal.rzpOrderId,
          mode: "sandbox",
          method: rzpChannel,
        }),
      });
      if (res.ok) {
        clearCart();
        router.push(`/order-confirmation/${rzpModal.orderNumber}`);
      }
    } finally {
      setVerifyingPayment(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-extrabold text-2xl">Your cart is empty</h1>
        <Link
          href="/shop"
          className="inline-block px-6 py-3 rounded-xl bg-[#0D1117] text-white text-sm font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display font-extrabold text-3xl text-[#0D1117] mb-8">Secure Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer & Shipping */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 sm:p-8 space-y-5">
            <h2 className="font-display font-bold text-xl text-[#0D1117]">
              1. Contact & Shipping Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Phone Number *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">PIN Code *</label>
                <input
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="400050"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Address Line 1 *</label>
                <input
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="House/Flat No., Building, Street"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Landmark / Area</label>
                <input
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">City *</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">State *</label>
                <input
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 sm:p-8 space-y-4">
            <h2 className="font-display font-bold text-xl text-[#0D1117]">2. Payment Method</h2>
            <div className="space-y-3">
              <label
                className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === "razorpay"
                    ? "border-[#0D1117] bg-[#FAF9F6]"
                    : "border-[#E5E2DC]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "razorpay"}
                  onChange={() => setPaymentMethod("razorpay")}
                  className="mt-1 accent-[#0D1117]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-[#0D1117]">
                      Razorpay Secure (UPI, Cards, NetBanking, Wallets)
                    </span>
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">
                    Instant payment via GPay, PhonePe, Paytm, Visa, Mastercard, RuPay & all Indian banks.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === "cod" ? "border-[#0D1117] bg-[#FAF9F6]" : "border-[#E5E2DC]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-[#0D1117]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-[#0D1117]">
                      Cash on Delivery (COD)
                    </span>
                    <Truck className="w-5 h-5 text-amber-600" />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">
                    Pay via cash or UPI QR at your doorstep upon delivery.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-5 h-fit">
          <h2 className="font-display font-bold text-xl text-[#0D1117]">Order Summary</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={`${item.product_id}-${item.variant}`} className="flex items-center gap-3 text-sm">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover bg-[#FAF9F6]"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#0D1117] truncate">{item.name}</p>
                  <p className="text-xs text-neutral-500">
                    {item.variant} × {item.quantity}
                  </p>
                </div>
                <span className="font-bold tabular-nums">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-3 border-t border-[#F0EDE6]">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon code"
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E5E2DC] text-xs font-mono uppercase outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => validateCoupon(coupon)}
              className="px-4 h-10 rounded-xl bg-[#0D1117] text-white text-xs font-semibold"
            >
              Apply
            </button>
          </div>
          {couponError && <p className="text-xs text-rose-600">{couponError}</p>}

          <div className="space-y-2 text-sm pt-2 border-t border-[#F0EDE6]">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-semibold tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon ({appliedCode})</span>
                <span className="font-semibold tabular-nums">-₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-neutral-600">Shipping</span>
              <span className="font-semibold">
                {shipping === 0 ? <span className="text-emerald-700">FREE</span> : `₹${shipping}`}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E5E2DC] font-display font-extrabold text-lg">
              <span>Total Payable</span>
              <span className="tabular-nums">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0D1117] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {loading
              ? "Processing..."
              : paymentMethod === "razorpay"
              ? `Pay ₹${total.toLocaleString("en-IN")} with Razorpay`
              : `Place COD Order (₹${total.toLocaleString("en-IN")})`}
          </button>
        </div>
      </form>

      {/* Integrated Razorpay Payment Modal (Sandbox Mode) */}
      {rzpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" />
          <div className="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl z-10 animate-fade-up">
            <div className="bg-[#0D1117] text-white p-6 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-amber-400 font-bold">
                  Razorpay Trusted Business
                </p>
                <h3 className="font-display font-extrabold text-xl mt-0.5">Dumboholic Nutrition</h3>
                <p className="text-xs text-neutral-400 font-mono mt-0.5">{rzpModal.rzpOrderId}</p>
              </div>
              <div className="text-right">
                <p className="font-display font-extrabold text-2xl tabular-nums">
                  ₹{(rzpModal.amount / 100).toLocaleString("en-IN")}
                </p>
                <button
                  onClick={() => setRzpModal(null)}
                  className="text-xs text-neutral-400 hover:text-white mt-1 inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "upi", label: "UPI / QR", icon: Smartphone },
                  { id: "card", label: "Card", icon: CreditCard },
                  { id: "netbanking", label: "NetBanking", icon: Building2 },
                ].map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setRzpChannel(ch.id as "upi" | "card" | "netbanking")}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      rzpChannel === ch.id
                        ? "border-[#0D1117] bg-[#FAF9F6] text-[#0D1117]"
                        : "border-[#E5E2DC] text-neutral-500"
                    }`}
                  >
                    <ch.icon className="w-4 h-4" />
                    {ch.label}
                  </button>
                ))}
              </div>

              {rzpChannel === "upi" && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-neutral-600">
                    UPI ID / VPA (GPay, PhonePe, Paytm)
                  </label>
                  <input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm font-mono outline-none focus:border-amber-500"
                  />
                </div>
              )}

              {rzpChannel === "card" && (
                <div className="space-y-3 text-xs">
                  <input
                    defaultValue="4242 •••• •••• 4242"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm font-mono outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      defaultValue="12/29"
                      className="h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm font-mono outline-none"
                    />
                    <input
                      defaultValue="842"
                      className="h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm font-mono outline-none"
                    />
                  </div>
                </div>
              )}

              {rzpChannel === "netbanking" && (
                <select className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none">
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>State Bank of India</option>
                  <option>Axis Bank</option>
                </select>
              )}

              <button
                type="button"
                disabled={verifyingPayment}
                onClick={handleConfirmSandboxPayment}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {verifyingPayment
                  ? "Verifying Payment..."
                  : `Authorize & Pay ₹${(rzpModal.amount / 100).toLocaleString("en-IN")}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
