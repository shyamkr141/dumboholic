"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { Category, Product } from "@/types";

export function ShopClient({
  initialProducts,
  initialTotal,
  categories,
}: {
  initialProducts: Product[];
  initialTotal: number;
  categories: Category[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "popularity");
  const [maxPrice, setMaxPrice] = useState<number>(
    Number(searchParams.get("maxPrice")) || 6000
  );
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(8);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
    setSearch(searchParams.get("search") || "");
    setSort(searchParams.get("sort") || "popularity");
  }, [searchParams]);

  const fetchFiltered = async (opts: {
    cat?: string;
    q?: string;
    s?: string;
    mp?: number;
    lim?: number;
  }) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      const c = opts.cat ?? category;
      const q = opts.q ?? search;
      const s = opts.s ?? sort;
      const mp = opts.mp ?? maxPrice;
      const lim = opts.lim ?? limit;

      if (c && c !== "all") params.set("category", c);
      if (q) params.set("search", q);
      if (s) params.set("sort", s);
      if (mp < 6000) params.set("maxPrice", String(mp));
      params.set("limit", String(lim));

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setTotal(data.total || 0);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltered({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sort, maxPrice, limit]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFiltered({ q: search });
  };

  const resetFilters = () => {
    setCategory("all");
    setSearch("");
    setSort("popularity");
    setMaxPrice(6000);
    setLimit(8);
    router.push("/shop");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5E2DC]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">
            Dumboholic Storefront
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0D1117]">
            {category === "all"
              ? "All Performance Supplements"
              : categories.find((c) => c.slug === category)?.name || "Shop"}
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Showing {products.length} of {total} lab-tested products
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <form onSubmit={handleSearch} className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
            />
          </form>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="lg:hidden flex-1 h-10 px-3.5 rounded-xl bg-white border border-[#E5E2DC] text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-600" />
              {mobileFiltersOpen ? "Hide Filters" : "Filters"}
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="flex-1 sm:flex-none h-10 px-3.5 rounded-xl bg-white border border-[#E5E2DC] text-sm font-medium outline-none focus:border-amber-500"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-6 sm:pt-8">
        {/* Sidebar Filters */}
        <aside className={`${mobileFiltersOpen ? "block" : "hidden"} lg:block space-y-6`}>
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-600" />
                Filters
              </h2>
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-amber-700 hover:underline inline-flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Category
              </p>
              <div className="space-y-1">
                <button
                  onClick={() => setCategory("all")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    category === "all"
                      ? "bg-[#0D1117] text-white"
                      : "hover:bg-[#FAF9F6] text-neutral-700"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium flex items-center justify-between transition-colors ${
                      category === cat.slug
                        ? "bg-[#0D1117] text-white"
                        : "hover:bg-[#FAF9F6] text-neutral-700"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs opacity-60">{cat.product_count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-2 pt-3 border-t border-[#F0EDE6]">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-500">
                <span>Max Price</span>
                <span className="text-[#0D1117] font-mono">₹{maxPrice.toLocaleString("en-IN")}</span>
              </div>
              <input
                type="range"
                min={500}
                max={6000}
                step={250}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>₹500</span>
                <span>₹6,000+</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-96 rounded-2xl bg-white border border-[#E5E2DC] animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E2DC] p-12 text-center space-y-3">
              <p className="font-display font-bold text-xl text-[#0D1117]">
                No products matched your filters
              </p>
              <p className="text-sm text-neutral-500">
                Try clearing your search or widening your price range.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-[#0D1117] text-white text-sm font-semibold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {products.length < total && (
            <div className="text-center pt-4">
              <button
                onClick={() => setLimit((l) => l + 8)}
                className="px-8 py-3 rounded-xl border border-[#0D1117] text-sm font-semibold hover:bg-[#0D1117] hover:text-white transition-colors"
              >
                Load More Products
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
