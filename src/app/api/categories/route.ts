import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbRun } from "@/lib/mysql";
import { getCategories } from "@/lib/queries";

export async function GET() {
  return NextResponse.json({ categories: await getCategories() });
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
  const res = await dbRun(
    "INSERT INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, 99)",
    [name.trim(), slug, description || "", image || "/images/whey-isolate.jpg"]
  );
  return NextResponse.json({ id: res.insertId, slug }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await dbRun("DELETE FROM categories WHERE id = ?", [Number(id)]);
  return NextResponse.json({ ok: true });
}
