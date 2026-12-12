import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const db = getDb();

  const rev = db
    .prepare("SELECT COALESCE(SUM(total), 0) as revenue, COUNT(*) as order_count FROM orders WHERE status != 'Cancelled'")
    .get() as { revenue: number; order_count: number };
  const paidRev = db
    .prepare("SELECT COALESCE(SUM(total), 0) as paid_revenue FROM orders WHERE payment_status = 'paid'")
    .get() as { paid_revenue: number };
  const customersCount = db
    .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'")
    .get() as { cnt: number };
  const productsCount = db.prepare("SELECT COUNT(*) as cnt FROM products").get() as { cnt: number };
  const lowStock = db
    .prepare("SELECT id, name, sku, stock FROM products WHERE stock <= 15 ORDER BY stock ASC LIMIT 5")
    .all();
  const customers = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              COUNT(o.id) as orders_count, COALESCE(SUM(o.total), 0) as total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    .all();

  const recentOrders = db
    .prepare("SELECT id, order_number, customer_name, total, status, payment_status, created_at FROM orders ORDER BY created_at DESC LIMIT 8")
    .all();

  return NextResponse.json({
    revenue: rev.revenue,
    paid_revenue: paidRev.paid_revenue,
    order_count: rev.order_count,
    customer_count: customersCount.cnt,
    product_count: productsCount.cnt,
    low_stock: lowStock,
    customers,
    recent_orders: recentOrders,
  });
}
