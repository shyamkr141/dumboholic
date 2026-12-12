import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbAll, dbGet, dbRun } from "@/lib/mysql";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  const all = searchParams.get("all") === "1";

  if (all) {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    const rows = await dbAll(
      `SELECT r.*, p.name as product_name FROM reviews r
       LEFT JOIN products p ON r.product_id = p.id
       ORDER BY r.created_at DESC`
    );
    return NextResponse.json({ reviews: rows });
  }

  if (productId) {
    const rows = await dbAll(
      "SELECT * FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC",
      [Number(productId)]
    );
    return NextResponse.json({ reviews: rows });
  }

  const rows = await dbAll(
    `SELECT r.*, p.name as product_name FROM reviews r
     LEFT JOIN products p ON r.product_id = p.id
     WHERE r.status = 'approved' ORDER BY r.created_at DESC LIMIT 12`
  );
  return NextResponse.json({ reviews: rows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const { product_id, author_name, rating, title, comment } = await req.json();
  if (!product_id || !rating || !title?.trim() || !comment?.trim()) {
    return NextResponse.json({ error: "All review fields are required." }, { status: 400 });
  }
  const name = user?.name || author_name?.trim() || "Verified Customer";
  const res = await dbRun(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'approved')`,
    [
      Number(product_id),
      user?.id ?? null,
      name,
      Math.min(5, Math.max(1, Number(rating))),
      title.trim(),
      comment.trim(),
      user ? 1 : 0,
    ]
  );

  const stats = await dbGet<{ avg_r: number; cnt: number }>(
    "SELECT AVG(rating) as avg_r, COUNT(*) as cnt FROM reviews WHERE product_id = ? AND status = 'approved'",
    [Number(product_id)]
  );
  if (stats) {
    await dbRun("UPDATE products SET rating = ?, review_count = ? WHERE id = ?", [
      Math.round((Number(stats.avg_r) || 5) * 10) / 10,
      Number(stats.cnt),
      Number(product_id),
    ]);
  }

  return NextResponse.json({ id: res.insertId }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { id, status } = await req.json();
  await dbRun("UPDATE reviews SET status = ? WHERE id = ?", [status, Number(id)]);
  return NextResponse.json({ ok: true });
}
