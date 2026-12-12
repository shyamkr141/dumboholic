import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/mysql";

export async function POST(req: Request) {
  try {
    const { order_number } = await req.json();
    const order = await dbGet<{ id: number; order_number: string; total: number }>(
      "SELECT id, order_number, total FROM orders WHERE order_number = ?",
      [order_number]
    );

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: order.total * 100,
          currency: "INR",
          receipt: order.order_number,
        }),
      });
      const data = await rzpRes.json();
      if (!rzpRes.ok) {
        return NextResponse.json({ error: data.error?.description || "Razorpay error" }, { status: 500 });
      }
      await dbRun("UPDATE orders SET razorpay_order_id = ? WHERE id = ?", [data.id, order.id]);
      return NextResponse.json({
        mode: "live",
        key_id: keyId,
        razorpay_order_id: data.id,
        amount: data.amount,
        currency: "INR",
      });
    }

    const demoOrderId = `order_rzp_${crypto.randomBytes(6).toString("hex")}`;
    await dbRun("UPDATE orders SET razorpay_order_id = ? WHERE id = ?", [demoOrderId, order.id]);

    return NextResponse.json({
      mode: "sandbox",
      key_id: "rzp_test_dumboholic_demo",
      razorpay_order_id: demoOrderId,
      amount: order.total * 100,
      currency: "INR",
    });
  } catch (err) {
    console.error("Razorpay create-order error:", err);
    return NextResponse.json({ error: "Payment initialization failed." }, { status: 500 });
  }
}
