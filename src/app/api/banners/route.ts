import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbRun } from "@/lib/mysql";
import { getBanners } from "@/lib/queries";

export async function GET() {
  return NextResponse.json({ banners: await getBanners(false) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { title, subtitle, cta_text, cta_link, image, badge, active } = await req.json();
  if (!title || !subtitle) {
    return NextResponse.json({ error: "Title and subtitle are required." }, { status: 400 });
  }
  const res = await dbRun(
    `INSERT INTO banners (title, subtitle, cta_text, cta_link, image, badge, active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      title,
      subtitle,
      cta_text || "Shop Now",
      cta_link || "/shop",
      image || "/images/hero-banner.jpg",
      badge || "",
      active === false ? 0 : 1,
    ]
  );
  return NextResponse.json({ id: res.insertId }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  await dbRun("DELETE FROM banners WHERE id = ?", [Number(id)]);
  return NextResponse.json({ ok: true });
}
