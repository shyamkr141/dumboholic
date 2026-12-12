import { getDb } from "./db";
import type { Banner, Category, Order, Product, Review } from "@/types";

interface RawProductRow {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  description: string;
  short_description: string;
  price: number;
  original_price: number;
  stock: number;
  rating: number;
  review_count: number;
  badge: string;
  featured: number;
  is_new_arrival: number;
  is_bestseller: number;
  images: string;
  variants: string;
  specs: string;
  features: string;
  created_at: string;
}

export function hydrateProduct(row: RawProductRow): Product {
  return {
    ...row,
    images: JSON.parse(row.images || "[]"),
    variants: JSON.parse(row.variants || "[]"),
    specs: JSON.parse(row.specs || "{}"),
    features: JSON.parse(row.features || "[]"),
  };
}

export function getCategories(): Category[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT c.*, COUNT(p.id) as product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all() as unknown as Category[];
}

export function getBanners(onlyActive = true): Banner[] {
  const db = getDb();
  const sql = onlyActive
    ? "SELECT * FROM banners WHERE active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM banners ORDER BY sort_order ASC, id ASC";
  return db.prepare(sql).all() as unknown as Banner[];
}

export function getProducts(filters?: {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  badge?: string;
  limit?: number;
  offset?: number;
}): { products: Product[]; total: number } {
  const db = getDb();
  const where: string[] = ["1=1"];
  const params: (string | number)[] = [];

  if (filters?.category && filters.category !== "all") {
    where.push("c.slug = ?");
    params.push(filters.category);
  }
  if (filters?.search) {
    where.push("(LOWER(p.name) LIKE ? OR LOWER(p.short_description) LIKE ? OR LOWER(c.name) LIKE ?)");
    const q = `%${filters.search.toLowerCase()}%`;
    params.push(q, q, q);
  }
  if (typeof filters?.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
    where.push("p.price >= ?");
    params.push(filters.minPrice);
  }
  if (typeof filters?.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    where.push("p.price <= ?");
    params.push(filters.maxPrice);
  }
  if (filters?.featured) {
    where.push("p.featured = 1");
  }
  if (filters?.bestseller) {
    where.push("p.is_bestseller = 1");
  }
  if (filters?.newArrival) {
    where.push("p.is_new_arrival = 1");
  }
  if (filters?.badge) {
    where.push("LOWER(p.badge) = LOWER(?)");
    params.push(filters.badge);
  }

  let orderBy = "p.is_bestseller DESC, p.id DESC";
  switch (filters?.sort) {
    case "price_asc":
      orderBy = "p.price ASC";
      break;
    case "price_desc":
      orderBy = "p.price DESC";
      break;
    case "newest":
      orderBy = "p.is_new_arrival DESC, p.created_at DESC, p.id DESC";
      break;
    case "popularity":
      orderBy = "p.review_count DESC, p.rating DESC";
      break;
  }

  const whereSql = where.join(" AND ");
  const countRow = db
    .prepare(
      `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE ${whereSql}`
    )
    .get(...params) as { total: number };

  const limit = filters?.limit ?? 50;
  const offset = filters?.offset ?? 0;

  const rows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as unknown as RawProductRow[];

  return {
    products: rows.map(hydrateProduct),
    total: countRow.total,
  };
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.slug = ?`
    )
    .get(slug) as unknown as RawProductRow | undefined;
  return row ? hydrateProduct(row) : null;
}

export function getApprovedReviews(productId?: number, limit = 20): Review[] {
  const db = getDb();
  if (productId) {
    return db
      .prepare(
        `SELECT r.*, p.name as product_name
         FROM reviews r
         LEFT JOIN products p ON r.product_id = p.id
         WHERE r.product_id = ? AND r.status = 'approved'
         ORDER BY r.created_at DESC LIMIT ?`
      )
      .all(productId, limit) as unknown as Review[];
  }
  return db
    .prepare(
      `SELECT r.*, p.name as product_name
       FROM reviews r
       LEFT JOIN products p ON r.product_id = p.id
       WHERE r.status = 'approved'
       ORDER BY r.created_at DESC LIMIT ?`
    )
    .all(limit) as unknown as Review[];
}

export function hydrateOrder(row: Record<string, unknown>): Order {
  return {
    ...(row as unknown as Order),
    shipping_address: JSON.parse((row.shipping_address as string) || "{}"),
    items: JSON.parse((row.items as string) || "[]"),
  };
}
