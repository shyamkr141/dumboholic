import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbAll, dbRun } from "@/lib/mysql";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ addresses: [] });
  const addresses = await dbAll(
    "SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC",
    [user.id]
  );
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { full_name, phone, line1, line2, city, state, pincode, is_default } = await req.json();
  if (!full_name || !phone || !line1 || !city || !state || !pincode) {
    return NextResponse.json({ error: "All address fields are required." }, { status: 400 });
  }
  if (is_default) {
    await dbRun("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [user.id]);
  }
  const res = await dbRun(
    `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [user.id, full_name, phone, line1, line2 || "", city, state, pincode, is_default ? 1 : 0]
  );
  return NextResponse.json({ id: res.insertId }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  await dbRun("DELETE FROM addresses WHERE id = ? AND user_id = ?", [Number(id), user.id]);
  return NextResponse.json({ ok: true });
}
