import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbAll, dbGet, dbRun } from "@/lib/mysql";
import { hydrateProduct } from "@/lib/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [] });

  const rows = await dbAll<Parameters<typeof hydrateProduct>[0]>(
    `SELECT p.*, c.name as category_name, c.slug as category_slug
     FROM wishlist w
     JOIN products p ON w.product_id = p.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE w.user_id = ?
     ORDER BY w.created_at DESC`,
    [user.id]
  );

  return NextResponse.json({ items: rows.map(hydrateProduct) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please login to save items to wishlist." }, { status: 401 });
  }
  const { product_id } = await req.json();
  const existing = await dbGet("SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?", [
    user.id,
    Number(product_id),
  ]);

  if (existing) {
    await dbRun("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?", [user.id, Number(product_id)]);
    return NextResponse.json({ wishlisted: false });
  }
  await dbRun("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)", [user.id, Number(product_id)]);
  return NextResponse.json({ wishlisted: true });
}
