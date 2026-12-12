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
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-white/95 backdrop-blur-md border-b border-[#E4E4E7]">
      {/* 1. Announcement Bar */}
      <div className="bg-[#0A0A0A] text-white text-[10px] sm:text-xs py-2 px-2 sm:px-3 text-center font-medium tracking-wide">
        <span className="inline-flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-500 shrink-0" />
          <span>
            FREE SHIPPING ₹999+ • CODE{" "}
            <span className="font-mono text-red-400 font-semibold">DUMBO10</span> FOR 10% OFF
          </span>
        </span>
      </div>

      {/* 2. Main Header */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Left: Mobile menu + Brand Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 text-[#0A0A0A] hover:bg-[#ECECEF] rounded-lg shrink-0"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0 group">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-red-600 flex items-center justify-center shadow-sm group-hover:bg-[#0A0A0A] transition-colors shrink-0">
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-colors" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M6 4h7a7 7 0 0 1 0 16H6V4z" />
                <path d="M10 9h3a3 3 0 0 1 0 6h-3V9z" />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-extrabold text-[14px] sm:text-lg tracking-tight text-[#0A0A0A]">
                DUMBOHOLIC
              </span>
              <span className="text-[8px] sm:text-[10px] tracking-[0.16em] uppercase text-red-600 font-semibold">
                Nutrition Lab
              </span>
            </div>
          </Link>
        </div>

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
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#ECECEF] border border-transparent focus:border-red-600 focus:bg-white text-sm outline-none transition-all"
            />
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-[#E4E4E7] overflow-hidden z-50">
              <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 bg-[#F5F5F7] border-b border-[#E4E4E7]">
                Suggested Products
              </div>
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  onClick={() => setShowSuggestions(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F5F5F7] transition-colors"
                >
                  <img
                    src={item.images[0] || "/images/whey-isolate.jpg"}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover bg-[#ECECEF]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0A0A0A] truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500">{item.category_name}</p>
                  </div>
                  <span className="text-sm font-bold text-[#0A0A0A] tabular-nums">
                    ₹{item.price.toLocaleString("en-IN")}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          <Link
            href="/account?tab=wishlist"
            className="relative p-1.5 sm:p-2.5 rounded-full hover:bg-[#ECECEF] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-[#0A0A0A]" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-red-600 text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-2 rounded-full hover:bg-[#ECECEF] transition-colors text-sm font-medium"
          >
            <User className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-[#0A0A0A]" />
            <span className="hidden xl:inline text-xs font-semibold">
              {user ? user.name.split(" ")[0] : "Login"}
            </span>
          </Link>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-[#0A0A0A] text-white hover:bg-neutral-800 transition-colors text-xs sm:text-sm font-semibold"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-5 px-1 rounded-full bg-red-600 text-white text-[10px] sm:text-xs font-bold tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* 3. Category Navigation Bar (Desktop) */}
      <nav className="hidden lg:block border-t border-[#E4E4E7] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-8 h-11">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:text-red-600 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4E4E7] bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search supplements..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#ECECEF] text-sm outline-none"
            />
          </form>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#F5F5F7] text-sm font-semibold text-[#0A0A0A] hover:bg-red-50"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-red-50 text-sm font-semibold text-red-700"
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
