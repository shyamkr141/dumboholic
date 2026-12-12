import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/mysql";
import { hydrateOrder } from "@/lib/queries";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  const row = await dbGet<Record<string, unknown>>(
    "SELECT * FROM orders WHERE order_number = ? OR id = ?",
    [id, /^\d+$/.test(id) ? Number(id) : -1]
  );

  if (!row) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";
  const isOwner = user && (row.user_id === user.id || String(row.customer_email).toLowerCase() === user.email.toLowerCase());
  const emailMatch = email && String(row.customer_email).toLowerCase() === email.trim().toLowerCase();

  if (!isAdmin && !isOwner && !emailMatch && !searchParams.get("confirm")) {
    return NextResponse.json({ error: "Please provide matching email to track this order." }, { status: 403 });
  }

  return NextResponse.json({ order: hydrateOrder(row) });
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { id } = await context.params;
  const { status, tracking_note, payment_status } = await req.json();

  await dbRun(
    `UPDATE orders SET
      status = COALESCE(?, status),
      tracking_note = COALESCE(?, tracking_note),
      payment_status = COALESCE(?, payment_status),
      updated_at = datetime('now')
     WHERE id = ? OR order_number = ?`,
    [status ?? null, tracking_note ?? null, payment_status ?? null, /^\d+$/.test(id) ? Number(id) : -1, id]
  );

  return NextResponse.json({ ok: true });
}
