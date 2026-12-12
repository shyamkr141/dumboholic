import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getProducts } from "@/lib/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const search = searchParams.get("search") || undefined;
  const sort = searchParams.get("sort") || undefined;
  const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
  const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 24;
  const offset = searchParams.get("offset") ? Number(searchParams.get("offset")) : 0;

  const data = getProducts({ category, search, sort, minPrice, maxPrice, limit, offset });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const {
      name,
      sku,
      category_id,
      short_description,
      description,
      price,
      original_price,
      stock,
      badge,
      featured,
      is_new_arrival,
      is_bestseller,
      images,
      variants,
      specs,
      features,
    } = body;

    if (!name || !category_id || !price) {
      return NextResponse.json({ error: "Name, category, and price are required." }, { status: 400 });
    }

    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO products (
          name, slug, sku, category_id, description, short_description,
          price, original_price, stock, badge, featured, is_new_arrival, is_bestseller,
          images, variants, specs, features
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name.trim(),
        slug,
        (sku || `DH-${Date.now().toString().slice(-5)}`).trim(),
        Number(category_id),
        description || short_description || "",
        short_description || "",
        Number(price),
        Number(original_price || price),
        Number(stock ?? 20),
        badge || "",
        featured ? 1 : 0,
        is_new_arrival ? 1 : 0,
        is_bestseller ? 1 : 0,
        JSON.stringify(Array.isArray(images) && images.length ? images : ["/images/whey-isolate.png"]),
        JSON.stringify(Array.isArray(variants) ? variants : []),
        JSON.stringify(specs || {}),
        JSON.stringify(Array.isArray(features) ? features : [])
      );

    return NextResponse.json({ id: Number(res.lastInsertRowid), slug }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
