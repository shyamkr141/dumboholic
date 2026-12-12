import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const db = getDb();
  const coupons = db.prepare("SELECT * FROM coupons ORDER BY id DESC").all();
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const body = await req.json();
  const db = getDb();

  // Action: validate coupon at checkout
  if (body.action === "validate") {
    const code = (body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);
    if (!code) return NextResponse.json({ error: "Enter a coupon code." }, { status: 400 });

    const coupon = db
      .prepare("SELECT * FROM coupons WHERE UPPER(code) = ? AND active = 1")
      .get(code) as
      | {
          id: number;
          code: string;
          discount_type: "percent" | "flat";
          discount_value: number;
          min_order: number;
          max_discount: number;
          expires_at: string | null;
        }
      | undefined;

    if (!coupon) {
      return NextResponse.json({ error: "Invalid or expired coupon code." }, { status: 404 });
    }
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
    }
    if (subtotal < coupon.min_order) {
      return NextResponse.json(
        { error: `Minimum order of ₹${coupon.min_order} required for ${coupon.code}.` },
        { status: 400 }
      );
    }

    let discount =
      coupon.discount_type === "percent"
        ? Math.round((subtotal * coupon.discount_value) / 100)
        : coupon.discount_value;
    if (coupon.max_discount > 0) {
      discount = Math.min(discount, coupon.max_discount);
    }
    discount = Math.min(discount, subtotal);

    return NextResponse.json({ valid: true, code: coupon.code, discount });
  }

  // Otherwise: admin create coupon
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { code, discount_type, discount_value, min_order, max_discount, expires_at } = body;
  if (!code || !discount_value) {
    return NextResponse.json({ error: "Code and discount value are required." }, { status: 400 });
  }
  const res = db
    .prepare(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, active, expires_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    )
    .run(
      code.trim().toUpperCase(),
      discount_type === "flat" ? "flat" : "percent",
      Number(discount_value),
      Number(min_order || 0),
      Number(max_discount || 0),
      expires_at || "2027-12-31"
    );
  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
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
  db.prepare("DELETE FROM coupons WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
