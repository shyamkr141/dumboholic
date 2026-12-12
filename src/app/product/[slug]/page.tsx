import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getApprovedReviews, getProductBySlug, getProducts } from "@/lib/queries";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.short_description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, relatedRes] = await Promise.all([
    getApprovedReviews(product.id),
    getProducts({ limit: 5 }),
  ]);
  const related = relatedRes.products.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      initialReviews={reviews}
      relatedProducts={related}
    />
  );
}
