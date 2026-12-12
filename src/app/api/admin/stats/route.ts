import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbAll, dbGet } from "@/lib/mysql";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const [rev, paidRev, customersCount, productsCount, lowStock, customers, recentOrders] =
    await Promise.all([
      dbGet<{ revenue: number; order_count: number }>(
        "SELECT COALESCE(SUM(total), 0) as revenue, COUNT(*) as order_count FROM orders WHERE status != 'Cancelled'"
      ),
      dbGet<{ paid_revenue: number }>(
        "SELECT COALESCE(SUM(total), 0) as paid_revenue FROM orders WHERE payment_status = 'paid'"
      ),
      dbGet<{ cnt: number }>("SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'"),
      dbGet<{ cnt: number }>("SELECT COUNT(*) as cnt FROM products"),
      dbAll("SELECT id, name, sku, stock FROM products WHERE stock <= 15 ORDER BY stock ASC LIMIT 5"),
      dbAll(
        `SELECT u.id, u.name, u.email, u.phone, u.created_at,
                COUNT(o.id) as orders_count, COALESCE(SUM(o.total), 0) as total_spent
         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id
         WHERE u.role = 'customer'
         GROUP BY u.id, u.name, u.email, u.phone, u.created_at
         ORDER BY u.created_at DESC`
      ),
      dbAll(
        "SELECT id, order_number, customer_name, total, status, payment_status, created_at FROM orders ORDER BY created_at DESC LIMIT 8"
      ),
    ]);

  return NextResponse.json({
    revenue: Number(rev?.revenue || 0),
    paid_revenue: Number(paidRev?.paid_revenue || 0),
    order_count: Number(rev?.order_count || 0),
    customer_count: Number(customersCount?.cnt || 0),
    product_count: Number(productsCount?.cnt || 0),
    low_stock: lowStock,
    customers,
    recent_orders: recentOrders,
  });
}
