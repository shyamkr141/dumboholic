import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getCategories } from "@/lib/queries";

export async function GET() {
  return NextResponse.json({ categories: getCategories() });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { name, description, image } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });
  }
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const db = getDb();
  const res = db
    .prepare("INSERT INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, 99)")
    .run(name.trim(), slug, description || "", image || "/images/whey-isolate.png");
  return NextResponse.json({ id: Number(res.lastInsertRowid), slug }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const db = getDb();
  db.prepare("DELETE FROM categories WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
