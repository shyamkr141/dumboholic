import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbAll, dbGet, dbRun } from "@/lib/mysql";
import { hydrateOrder } from "@/lib/queries";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  if (scope === "admin") {
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    const rows = await dbAll<Record<string, unknown>>("SELECT * FROM orders ORDER BY created_at DESC");
    return NextResponse.json({ orders: rows.map(hydrateOrder) });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await dbAll<Record<string, unknown>>(
    "SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC",
    [user.id, user.email]
  );
  return NextResponse.json({ orders: rows.map(hydrateOrder) });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      items,
      coupon_code,
      payment_method,
    } = body;

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !Array.isArray(items) || !items.length) {
      return NextResponse.json({ error: "Complete customer, address, and cart details are required." }, { status: 400 });
    }

    let subtotal = 0;
    for (const item of items) {
      const prod = await dbGet<{ price: number; variants: string }>(
        "SELECT price, variants FROM products WHERE id = ?",
        [Number(item.product_id)]
      );
      if (!prod) {
        return NextResponse.json({ error: `Product ${item.name || item.product_id} not found.` }, { status: 400 });
      }
      const variants = JSON.parse(prod.variants || "[]") as { name: string; price: number }[];
      const matched = variants.find((v) => v.name === item.variant);
      const unitPrice = matched ? matched.price : prod.price;
      subtotal += unitPrice * Math.max(1, Number(item.quantity));
    }

    let discount = 0;
    let appliedCoupon: string | null = null;
    if (coupon_code) {
      const coupon = await dbGet<{
        discount_type: string;
        discount_value: number;
        min_order: number;
        max_discount: number;
        code: string;
      }>("SELECT * FROM coupons WHERE UPPER(code) = ? AND active = 1", [
        String(coupon_code).trim().toUpperCase(),
      ]);
      if (coupon && subtotal >= coupon.min_order) {
        discount =
          coupon.discount_type === "percent"
            ? Math.round((subtotal * coupon.discount_value) / 100)
            : coupon.discount_value;
        if (coupon.max_discount > 0) discount = Math.min(discount, coupon.max_discount);
        discount = Math.min(discount, subtotal);
        appliedCoupon = coupon.code;
      }
    }

    const shipping = subtotal - discount >= 999 ? 0 : 79;
    const total = Math.max(0, subtotal - discount + shipping);
    const orderNumber = `DH-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const isCod = payment_method === "cod";

    const res = await dbRun(
      `INSERT INTO orders (
        order_number, user_id, customer_name, customer_email, customer_phone,
        shipping_address, items, subtotal, discount, shipping, total, coupon_code,
        payment_method, payment_status, status, tracking_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderNumber,
        user?.id ?? null,
        customer_name.trim(),
        customer_email.trim().toLowerCase(),
        customer_phone.trim(),
        JSON.stringify(shipping_address),
        JSON.stringify(items),
        subtotal,
        discount,
        shipping,
        total,
        appliedCoupon,
        payment_method || "razorpay",
        "pending",
        isCod ? "Confirmed" : "Processing",
        isCod ? "COD order confirmed • Preparing for dispatch" : "Awaiting payment confirmation",
      ]
    );

    if (isCod) {
      for (const item of items) {
        await dbRun("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?", [
          Number(item.quantity),
          Number(item.product_id),
        ]);
      }
      if (appliedCoupon) {
        await dbRun("UPDATE coupons SET usage_count = usage_count + 1 WHERE code = ?", [appliedCoupon]);
      }
    }

    return NextResponse.json(
      {
        order: {
          id: res.insertId,
          order_number: orderNumber,
          subtotal,
          discount,
          shipping,
          total,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Order create error:", err);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
