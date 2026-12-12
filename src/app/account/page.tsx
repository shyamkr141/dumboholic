"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, LogOut, MapPin, Package, Plus, ShieldCheck, Trash2, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import type { Order, Product } from "@/types";

interface Address {
  id: number;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
}

function AccountContent() {
  const { user, setUser, showToast } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("tab") || "orders");

  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");

  const [newAddr, setNewAddr] = useState({
    full_name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name);
    setProfilePhone(user.phone);
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []));
    fetch("/api/addresses")
      .then((r) => r.json())
      .then((d) => setAddresses(d.addresses || []));
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((d) => setWishlistProducts(d.items || []));
  }, [user]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    showToast("Logged out");
    router.push("/");
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profileName, phone: profilePhone }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      showToast("Profile updated!");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddr),
    });
    if (res.ok) {
      const d = await fetch("/api/addresses").then((r) => r.json());
      setAddresses(d.addresses || []);
      setNewAddr({ full_name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "" });
      showToast("Address saved!");
    }
  };

  const handleDeleteAddress = async (id: number) => {
    await fetch(`/api/addresses?id=${id}`, { method: "DELETE" });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-extrabold text-2xl">Sign in to view your account</h1>
        <Link
          href="/login"
          className="inline-block px-6 py-3 rounded-xl bg-[#0D1117] text-white text-sm font-semibold"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700">My Account</p>
          <h1 className="font-display font-extrabold text-3xl text-[#0D1117]">
            Hello, {user.name}
          </h1>
          <p className="text-sm text-neutral-500">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="px-4 py-2.5 rounded-xl bg-amber-500 text-[#0D1117] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Open Admin Dashboard
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#FAF9F6] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="flex overflow-x-auto flex-nowrap sm:flex-wrap gap-2 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {[
          { id: "orders", label: "Orders & Tracking", icon: Package },
          { id: "addresses", label: "Saved Addresses", icon: MapPin },
          { id: "wishlist", label: "Wishlist", icon: Heart },
          { id: "profile", label: "Profile Settings", icon: User },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? "bg-[#0D1117] text-white"
                : "bg-white border border-[#E5E2DC] text-neutral-700 hover:bg-[#FAF9F6]"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E2DC] p-10 text-center space-y-3">
              <p className="font-display font-bold text-lg">No orders yet</p>
              <Link
                href="/shop"
                className="inline-block px-5 py-2.5 rounded-xl bg-[#0D1117] text-white text-xs font-semibold"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#F0EDE6]">
                  <div>
                    <span className="font-mono font-bold text-sm text-[#0D1117]">
                      {ord.order_number}
                    </span>
                    <p className="text-xs text-neutral-500">
                      Placed on {new Date(ord.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold">
                      {ord.status}
                    </span>
                    <span className="font-display font-extrabold text-base tabular-nums">
                      ₹{ord.total.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-neutral-600">{ord.tracking_note}</p>
                <div className="flex flex-wrap gap-3">
                  {ord.items.map((it, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] text-xs font-medium text-[#0D1117]"
                    >
                      {it.name} ({it.variant}) × {it.quantity}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "addresses" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-5 flex justify-between items-start"
              >
                <div className="text-sm space-y-1">
                  <p className="font-bold text-[#0D1117]">{addr.full_name}</p>
                  <p className="text-neutral-600">{addr.line1}</p>
                  {addr.line2 && <p className="text-neutral-600">{addr.line2}</p>}
                  <p className="text-neutral-600">
                    {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                  <p className="text-xs text-neutral-500">{addr.phone}</p>
                </div>
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="p-2 text-neutral-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3 h-fit"
          >
            <h3 className="font-display font-bold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-600" /> Add New Address
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name"
                value={newAddr.full_name}
                onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <input
                required
                placeholder="Phone"
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <input
                required
                placeholder="Address Line 1"
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                className="col-span-2 h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <input
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <input
                required
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <input
                required
                placeholder="PIN Code"
                value={newAddr.pincode}
                onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                className="col-span-2 h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0D1117] text-white text-xs font-bold"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === "wishlist" && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {wishlistProducts.length === 0 ? (
            <p className="text-sm text-neutral-500 col-span-full">Your wishlist is empty.</p>
          ) : (
            wishlistProducts.map((p) => <ProductCard key={p.id} product={p} />)
          )}
        </div>
      )}

      {tab === "profile" && (
        <form
          onSubmit={handleProfileSave}
          className="bg-white rounded-2xl border border-[#E5E2DC] p-6 max-w-md space-y-4"
        >
          <h3 className="font-display font-bold text-lg">Profile Details</h3>
          <div>
            <label className="block text-xs font-semibold text-neutral-600 mb-1">Full Name</label>
            <input
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-600 mb-1">Phone</label>
            <input
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#0D1117] text-white text-sm font-semibold"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10">Loading account...</div>}>
      <AccountContent />
    </Suspense>
  );
}
