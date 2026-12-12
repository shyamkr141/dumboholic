"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  FolderTree,
  Image as ImageIcon,
  MessageSquare,
  Package,
  Plus,
  ShieldAlert,
  ShoppingCart,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Banner, Category, Coupon, Order, Product, Review } from "@/types";

interface AdminStats {
  revenue: number;
  paid_revenue: number;
  order_count: number;
  customer_count: number;
  product_count: number;
  low_stock: { id: number; name: string; sku: string; stock: number }[];
  customers: {
    id: number;
    name: string;
    email: string;
    phone: string;
    orders_count: number;
    total_spent: number;
  }[];
  recent_orders: {
    id: number;
    order_number: string;
    customer_name: string;
    total: number;
    status: string;
    payment_status: string;
  }[];
}

export default function AdminDashboardPage() {
  const { user, showToast } = useStore();
  const [tab, setTab] = useState<
    "overview" | "products" | "categories" | "orders" | "customers" | "coupons" | "banners" | "reviews"
  >("overview");

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // New Product Form
  const [newProd, setNewProd] = useState({
    name: "",
    sku: "",
    category_id: "",
    short_description: "",
    price: "",
    original_price: "",
    stock: "30",
    badge: "New",
    images: ["/images/whey-isolate.jpg"],
  });

  // New Category Form
  const [newCat, setNewCat] = useState({ name: "", description: "" });

  // New Coupon Form
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discount_type: "percent",
    discount_value: "15",
    min_order: "999",
    max_discount: "500",
  });

  // New Banner Form
  const [newBanner, setNewBanner] = useState({
    title: "",
    subtitle: "",
    cta_text: "Shop Now",
    cta_link: "/shop",
    badge: "LIMITED EDITION",
    image: "/images/hero-banner.jpg",
  });

  const loadAll = async () => {
    const [st, pr, ca, or, co, ba, rv] = await Promise.all([
      fetch("/api/admin/stats").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/products?limit=100").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/orders?scope=admin").then((r) => (r.ok ? r.json() : { orders: [] })),
      fetch("/api/coupons").then((r) => (r.ok ? r.json() : { coupons: [] })),
      fetch("/api/banners").then((r) => r.json()),
      fetch("/api/reviews?all=1").then((r) => (r.ok ? r.json() : { reviews: [] })),
    ]);
    if (st) setStats(st);
    setProducts(pr.products || []);
    setCategories(ca.categories || []);
    if (ca.categories?.[0] && !newProd.category_id) {
      setNewProd((p) => ({ ...p, category_id: String(ca.categories[0].id) }));
    }
    setOrders(or.orders || []);
    setCoupons(co.coupons || []);
    setBanners(ba.banners || []);
    setReviews(rv.reviews || []);
  };

  useEffect(() => {
    if (user?.role === "admin") {
      loadAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="font-display font-extrabold text-2xl text-[#0D1117]">Admin Access Required</h1>
        <p className="text-sm text-neutral-600">
          Please sign in with an administrator account (e.g., use Demo Admin on the Login page).
        </p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 rounded-xl bg-[#0D1117] text-white text-sm font-semibold"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setNewProd((prev) => ({
            ...prev,
            images: [...prev.images, reader.result as string],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProd),
    });
    if (res.ok) {
      showToast("Product added!");
      setNewProd({
        name: "",
        sku: "",
        category_id: String(categories[0]?.id || 1),
        short_description: "",
        price: "",
        original_price: "",
        stock: "30",
        badge: "New",
        images: ["/images/whey-isolate.jpg"],
      });
      loadAll();
    }
  };

  const updateProductStock = async (id: number, stock: number) => {
    await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock }),
    });
    showToast("Stock updated");
    loadAll();
  };

  const deleteProduct = async (id: number) => {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    showToast("Product deleted");
    loadAll();
  };

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCat),
    });
    if (res.ok) {
      setNewCat({ name: "", description: "" });
      showToast("Category created");
      loadAll();
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        tracking_note: `Order status updated to ${status} by Admin`,
      }),
    });
    showToast(`Order marked as ${status}`);
    loadAll();
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCoupon),
    });
    if (res.ok) {
      setNewCoupon({
        code: "",
        discount_type: "percent",
        discount_value: "15",
        min_order: "999",
        max_discount: "500",
      });
      showToast("Coupon created");
      loadAll();
    }
  };

  const createBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBanner),
    });
    if (res.ok) {
      setNewBanner({
        title: "",
        subtitle: "",
        cta_text: "Shop Now",
        cta_link: "/shop",
        badge: "NEW DROP",
        image: "/images/hero-banner.jpg",
      });
      showToast("Banner added");
      loadAll();
    }
  };

  const toggleReviewStatus = async (id: number, status: string) => {
    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadAll();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Dumboholic Control Center
          </p>
          <h1 className="font-display font-extrabold text-3xl text-[#0D1117]">Admin Dashboard</h1>
        </div>
        <Link
          href="/shop"
          className="px-4 py-2.5 rounded-xl bg-[#0D1117] text-white text-xs font-semibold w-fit"
        >
          View Live Storefront →
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto flex-nowrap lg:flex-wrap gap-2 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {[
          { id: "overview", label: "Overview & Reports", icon: BarChart3 },
          { id: "products", label: "Products & Stock", icon: Package },
          { id: "categories", label: "Categories", icon: FolderTree },
          { id: "orders", label: "Orders", icon: ShoppingCart },
          { id: "customers", label: "Customers", icon: Users },
          { id: "coupons", label: "Coupons", icon: Tag },
          { id: "banners", label: "Banners", icon: ImageIcon },
          { id: "reviews", label: "Reviews", icon: MessageSquare },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? "bg-[#0D1117] text-white"
                : "bg-white border border-[#E5E2DC] text-neutral-700 hover:bg-[#FAF9F6]"
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "overview" && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              { label: "Total Revenue", val: `₹${stats.revenue.toLocaleString("en-IN")}` },
              { label: "Verified Paid Revenue", val: `₹${stats.paid_revenue.toLocaleString("en-IN")}` },
              { label: "Total Orders", val: stats.order_count },
              { label: "Registered Customers", val: stats.customer_count },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-1"
              >
                <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  {kpi.label}
                </p>
                <p className="font-display font-extrabold text-3xl text-[#0D1117] tabular-nums">
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">Recent Orders</h2>
              <div className="divide-y divide-[#F0EDE6] text-sm">
                {stats.recent_orders.map((o) => (
                  <div key={o.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-mono font-bold text-xs">{o.order_number}</p>
                      <p className="text-xs text-neutral-500">{o.customer_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold tabular-nums">₹{o.total.toLocaleString("en-IN")}</p>
                      <p className="text-[11px] text-amber-700 font-semibold">{o.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">Low Stock Alerts (≤ 15 units)</h2>
              {stats.low_stock.length === 0 ? (
                <p className="text-sm text-emerald-700">All products are well stocked.</p>
              ) : (
                <div className="divide-y divide-[#F0EDE6] text-sm">
                  {stats.low_stock.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs font-mono text-neutral-400">{p.sku}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
                        {p.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Products */}
      {tab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form
            onSubmit={createProduct}
            className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3 h-fit"
          >
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-600" /> Add New Product
            </h2>
            <input
              required
              placeholder="Product Name"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="SKU (e.g. DH-099)"
                value={newProd.sku}
                onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <select
                value={newProd.category_id}
                onChange={(e) => setNewProd({ ...newProd, category_id: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                type="number"
                placeholder="Price (₹)"
                value={newProd.price}
                onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <input
                type="number"
                placeholder="MRP (₹)"
                value={newProd.original_price}
                onChange={(e) => setNewProd({ ...newProd, original_price: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
              <input
                type="number"
                placeholder="Stock"
                value={newProd.stock}
                onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Short description"
              value={newProd.short_description}
              onChange={(e) => setNewProd({ ...newProd, short_description: e.target.value })}
              className="w-full p-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
            <div>
              <label className="block text-xs font-semibold text-neutral-600 mb-1">
                Upload Multiple Product Images
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="text-xs"
              />
              <p className="text-[11px] text-neutral-400 mt-1">
                {newProd.images.length} image(s) attached
              </p>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0D1117] text-white text-xs font-bold"
            >
              Create Product
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAF9F6] text-xs uppercase text-neutral-500 border-b border-[#E5E2DC]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE6]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0D1117]">{p.name}</p>
                        <p className="text-xs text-neutral-400">{p.category_name}</p>
                      </td>
                      <td className="px-4 py-3 font-bold tabular-nums">
                        ₹{p.price.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          defaultValue={p.stock}
                          onBlur={(e) => updateProductStock(p.id, Number(e.target.value))}
                          className="w-16 h-8 px-2 rounded-lg border border-[#E5E2DC] text-xs font-mono"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-1.5 text-neutral-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Categories */}
      {tab === "categories" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form
            onSubmit={createCategory}
            className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3 h-fit"
          >
            <h2 className="font-display font-bold text-lg">Add Category</h2>
            <input
              required
              placeholder="Category Name"
              value={newCat.name}
              onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
            <input
              placeholder="Description"
              value={newCat.description}
              onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D1117] text-white text-xs font-bold"
            >
              Add Category
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] divide-y divide-[#F0EDE6]">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">{c.name}</p>
                  <p className="text-xs text-neutral-500">{c.product_count} products</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/categories?id=${c.id}`, { method: "DELETE" });
                    loadAll();
                  }}
                  className="p-2 text-neutral-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders */}
      {tab === "orders" && (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-xs uppercase text-neutral-500 border-b border-[#E5E2DC]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE6]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono font-bold text-xs">{o.order_number}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{o.customer_name}</p>
                      <p className="text-xs text-neutral-500">{o.customer_email}</p>
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums">
                      ₹{o.total.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-xs uppercase">
                      {o.payment_method} ({o.payment_status})
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                        className="h-8 px-2.5 rounded-lg border border-[#E5E2DC] text-xs font-semibold"
                      >
                        {["Processing", "Confirmed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customers */}
      {tab === "customers" && stats && (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[520px]">
            <thead className="bg-[#FAF9F6] text-xs uppercase text-neutral-500 border-b border-[#E5E2DC]">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6]">
              {stats.customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-neutral-500">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{c.phone || "—"}</td>
                  <td className="px-4 py-3 font-bold">{c.orders_count}</td>
                  <td className="px-4 py-3 font-bold tabular-nums">
                    ₹{c.total_spent.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* Coupons */}
      {tab === "coupons" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form
            onSubmit={createCoupon}
            className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3 h-fit"
          >
            <h2 className="font-display font-bold text-lg">Create Coupon</h2>
            <input
              required
              placeholder="Code (e.g. GAINZ15)"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm font-mono uppercase outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newCoupon.discount_type}
                onChange={(e) => setNewCoupon({ ...newCoupon, discount_type: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
              <input
                type="number"
                required
                placeholder="Value"
                value={newCoupon.discount_value}
                onChange={(e) => setNewCoupon({ ...newCoupon, discount_value: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Min Order (₹)"
                value={newCoupon.min_order}
                onChange={(e) => setNewCoupon({ ...newCoupon, min_order: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm"
              />
              <input
                type="number"
                placeholder="Max Discount (₹)"
                value={newCoupon.max_discount}
                onChange={(e) => setNewCoupon({ ...newCoupon, max_discount: e.target.value })}
                className="h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D1117] text-white text-xs font-bold"
            >
              Create Coupon
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] divide-y divide-[#F0EDE6]">
            {coupons.map((cp) => (
              <div key={cp.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono font-bold text-sm">{cp.code}</p>
                  <p className="text-xs text-neutral-500">
                    {cp.discount_type === "percent"
                      ? `${cp.discount_value}% off`
                      : `₹${cp.discount_value} off`}{" "}
                    • Min ₹{cp.min_order} • Used {cp.usage_count}×
                  </p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/coupons?id=${cp.id}`, { method: "DELETE" });
                    loadAll();
                  }}
                  className="p-2 text-neutral-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banners */}
      {tab === "banners" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form
            onSubmit={createBanner}
            className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3 h-fit"
          >
            <h2 className="font-display font-bold text-lg">Add Homepage Banner</h2>
            <input
              required
              placeholder="Headline"
              value={newBanner.title}
              onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
            <textarea
              required
              rows={2}
              placeholder="Subtitle"
              value={newBanner.subtitle}
              onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
              className="w-full p-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
            <input
              placeholder="Badge text"
              value={newBanner.badge}
              onChange={(e) => setNewBanner({ ...newBanner, badge: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#E5E2DC] text-sm outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D1117] text-white text-xs font-bold"
            >
              Add Banner
            </button>
          </form>

          <div className="space-y-3">
            {banners.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-sm">{b.title}</p>
                  <p className="text-xs text-neutral-500 line-clamp-1">{b.subtitle}</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/banners?id=${b.id}`, { method: "DELETE" });
                    loadAll();
                  }}
                  className="p-2 text-neutral-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      {tab === "reviews" && (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] divide-y divide-[#F0EDE6]">
          {reviews.map((rv) => (
            <div key={rv.id} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-sm">
                  {rv.title} ({rv.rating}★)
                </p>
                <p className="text-xs text-neutral-500">
                  {rv.author_name} • {rv.product_name}
                </p>
                <p className="text-xs text-neutral-600 mt-1">{rv.comment}</p>
              </div>
              <button
                onClick={() =>
                  toggleReviewStatus(rv.id, rv.status === "approved" ? "hidden" : "approved")
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  rv.status === "approved"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {rv.status === "approved" ? "Approved" : "Hidden"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
