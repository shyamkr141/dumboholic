"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";

const NAV_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "Whey Protein", href: "/shop?category=whey-protein" },
  { label: "Pre-Workout", href: "/shop?category=pre-workout" },
  { label: "Creatine", href: "/shop?category=creatine-amino" },
  { label: "Vitamins", href: "/shop?category=vitamins-wellness" },
  { label: "Plant Protein", href: "/shop?category=plant-protein" },
  { label: "Track Order", href: "/track-order" },
];

export function Header() {
  const { cartCount, setCartOpen, wishlistIds, user } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(searchQuery.trim())}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.products || []);
          setShowSuggestions(true);
        }
      } catch {
        // ignore
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setShowSuggestions(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E2DC]">
      {/* 1. Announcement Bar */}
      <div className="bg-[#0D1117] text-white text-[10px] sm:text-xs py-2 px-3 text-center font-medium tracking-wide">
        <span className="inline-flex items-center gap-1.5 flex-wrap justify-center">
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
          <span>
            FREE SHIPPING ₹999+ • CODE{" "}
            <span className="font-mono text-amber-400 font-semibold">DUMBO10</span> FOR 10% OFF
          </span>
        </span>
      </div>

      {/* 2. Main Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 -ml-1 text-[#0D1117] hover:bg-[#F3F1EC] rounded-lg"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0D1117] flex items-center justify-center shadow-sm group-hover:bg-amber-600 transition-colors">
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M6 4h7a7 7 0 0 1 0 16H6V4z" />
              <path d="M10 9h3a3 3 0 0 1 0 6h-3V9z" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-[#0D1117]">
              DUMBOHOLIC
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-amber-700 font-semibold">
              Nutrition Lab
            </span>
          </div>
        </Link>

        {/* Search Bar with Live Suggestions */}
        <div ref={searchRef} className="hidden md:block relative flex-1 max-w-md mx-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              placeholder="Search whey isolate, creatine, pre-workout..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F3F1EC] border border-transparent focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
            />
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-[#E5E2DC] overflow-hidden z-50">
              <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 bg-[#FAF9F6] border-b border-[#E5E2DC]">
                Suggested Products
              </div>
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  onClick={() => setShowSuggestions(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#FAF9F6] transition-colors"
                >
                  <img
                    src={item.images[0] || "/images/whey-isolate.jpg"}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover bg-[#F3F1EC]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0D1117] truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500">{item.category_name}</p>
                  </div>
                  <span className="text-sm font-bold text-[#0D1117] tabular-nums">
                    ₹{item.price.toLocaleString("en-IN")}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          <Link
            href="/account?tab=wishlist"
            className="relative p-2.5 rounded-full hover:bg-[#F3F1EC] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5 text-[#0D1117]" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-full hover:bg-[#F3F1EC] transition-colors text-sm font-medium"
          >
            <User className="w-5 h-5 text-[#0D1117]" />
            <span className="hidden xl:inline text-xs font-semibold">
              {user ? user.name.split(" ")[0] : "Login"}
            </span>
          </Link>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0D1117] text-white hover:bg-neutral-800 transition-colors text-sm font-semibold"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-amber-500 text-[#0D1117] text-xs font-bold tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* 3. Category Navigation Bar (Desktop) */}
      <nav className="hidden lg:block border-t border-[#F0EDE6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-8 h-11">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:text-amber-700 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E2DC] bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search supplements..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F3F1EC] text-sm outline-none"
            />
          </form>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] text-sm font-semibold text-[#0D1117] hover:bg-amber-50"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-amber-50 text-sm font-semibold text-amber-800"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
