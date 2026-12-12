import { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/queries";
import { ShopClient } from "@/components/ShopClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Supplements",
  description:
    "Browse Dumboholic whey protein isolates, pre-workouts, micronized creatine, vitamins, and gym accessories.",
};

export default async function ShopPage() {
  const [categories, { products, total }] = await Promise.all([
    getCategories(),
    getProducts({ limit: 8 }),
  ]);

  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10">Loading store...</div>}>
      <ShopClient initialProducts={products} initialTotal={total} categories={categories} />
    </Suspense>
  );
}
