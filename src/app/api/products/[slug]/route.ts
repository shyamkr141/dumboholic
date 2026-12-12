import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getApprovedReviews, getProductBySlug } from "@/lib/queries";

export async function GET(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const product = getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const reviews = getApprovedReviews(product.id);
  return NextResponse.json({ product, reviews });
}

export async function PATCH(req: Request, context: { params: Promise<{ slug: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { slug } = await context.params;
  const body = await req.json();
  const db = getDb();

  const isId = /^\d+$/.test(slug);
  const existing = db
    .prepare(`SELECT id FROM products WHERE ${isId ? "id = ?" : "slug = ?"}`)
    .get(isId ? Number(slug) : slug) as { id: number } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  db.prepare(
    `UPDATE products SET
      name = COALESCE(?, name),
      sku = COALESCE(?, sku),
      category_id = COALESCE(?, category_id),
      short_description = COALESCE(?, short_description),
      description = COALESCE(?, description),
      price = COALESCE(?, price),
      original_price = COALESCE(?, original_price),
      stock = COALESCE(?, stock),
      badge = COALESCE(?, badge),
      featured = COALESCE(?, featured),
      is_new_arrival = COALESCE(?, is_new_arrival),
      is_bestseller = COALESCE(?, is_bestseller),
      images = COALESCE(?, images),
      variants = COALESCE(?, variants)
     WHERE id = ?`
  ).run(
    body.name ?? null,
    body.sku ?? null,
    body.category_id ? Number(body.category_id) : null,
    body.short_description ?? null,
    body.description ?? null,
    body.price !== undefined ? Number(body.price) : null,
    body.original_price !== undefined ? Number(body.original_price) : null,
    body.stock !== undefined ? Number(body.stock) : null,
    body.badge !== undefined ? body.badge : null,
    body.featured !== undefined ? (body.featured ? 1 : 0) : null,
    body.is_new_arrival !== undefined ? (body.is_new_arrival ? 1 : 0) : null,
    body.is_bestseller !== undefined ? (body.is_bestseller ? 1 : 0) : null,
    body.images ? JSON.stringify(body.images) : null,
    body.variants ? JSON.stringify(body.variants) : null,
    existing.id
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { slug } = await context.params;
  const db = getDb();
  const isId = /^\d+$/.test(slug);
  db.prepare(`DELETE FROM products WHERE ${isId ? "id = ?" : "slug = ?"}`).run(
    isId ? Number(slug) : slug
  );
  return NextResponse.json({ ok: true });
}
