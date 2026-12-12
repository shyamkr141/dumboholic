import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ addresses: [] });
  const db = getDb();
  const addresses = db
    .prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC")
    .all(user.id);
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { full_name, phone, line1, line2, city, state, pincode, is_default } = await req.json();
  if (!full_name || !phone || !line1 || !city || !state || !pincode) {
    return NextResponse.json({ error: "All address fields are required." }, { status: 400 });
  }
  const db = getDb();
  if (is_default) {
    db.prepare("UPDATE addresses SET is_default = 0 WHERE user_id = ?").run(user.id);
  }
  const res = db
    .prepare(
      `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(user.id, full_name, phone, line1, line2 || "", city, state, pincode, is_default ? 1 : 0);
  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const db = getDb();
  db.prepare("DELETE FROM addresses WHERE id = ? AND user_id = ?").run(Number(id), user.id);
  return NextResponse.json({ ok: true });
}
