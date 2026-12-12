import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/mysql";

export async function POST(req: Request) {
  try {
    const { order_number, razorpay_order_id, razorpay_payment_id, razorpay_signature, mode, method } =
      await req.json();

    const order = await dbGet<{
      id: number;
      items: string;
      coupon_code: string | null;
      payment_status: string;
    }>("SELECT * FROM orders WHERE order_number = ?", [order_number]);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (mode === "live" && keySecret) {
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");
      if (expected !== razorpay_signature) {
        await dbRun("UPDATE orders SET payment_status = 'failed' WHERE id = ?", [order.id]);
        return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
      }
    }

    const paymentId = razorpay_payment_id || `pay_rzp_${crypto.randomBytes(6).toString("hex")}`;
    await dbRun(
      `UPDATE orders SET
        payment_status = 'paid',
        payment_method = COALESCE(?, payment_method),
        razorpay_payment_id = ?,
        status = 'Confirmed',
        tracking_note = 'Payment verified via Razorpay • Preparing for dispatch',
        updated_at = datetime('now')
       WHERE id = ?`,
      [method || null, paymentId, order.id]
    );

    if (order.payment_status !== "paid") {
      const items = JSON.parse(order.items || "[]") as { product_id: number; quantity: number }[];
      for (const item of items) {
        await dbRun("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?", [
          Number(item.quantity),
          Number(item.product_id),
        ]);
      }
      if (order.coupon_code) {
        await dbRun("UPDATE coupons SET usage_count = usage_count + 1 WHERE code = ?", [order.coupon_code]);
      }
    }

    return NextResponse.json({ verified: true, order_number, payment_id: paymentId });
  } catch (err) {
    console.error("Razorpay verify error:", err);
    return NextResponse.json({ error: "Payment verification error." }, { status: 500 });
  }
}
