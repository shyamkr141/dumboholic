import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package, Truck } from "lucide-react";
import { getDb } from "@/lib/db";
import { hydrateOrder } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE order_number = ?")
    .get(orderNumber) as Record<string, unknown> | undefined;

  if (!row) notFound();
  const order = hydrateOrder(row);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white rounded-3xl border border-[#E5E2DC] p-8 sm:p-10 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Order Confirmed
          </p>
          <h1 className="font-display font-extrabold text-3xl text-[#0D1117]">
            Thank You, {order.customer_name}!
          </h1>
          <p className="text-sm text-neutral-600">
            Your order <span className="font-mono font-bold text-[#0D1117]">{order.order_number}</span>{" "}
            has been received. A confirmation has been logged for {order.customer_email}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E2DC] text-xs">
          <div>
            <p className="text-neutral-500">Order Status</p>
            <p className="font-bold text-[#0D1117] mt-0.5">{order.status}</p>
          </div>
          <div>
            <p className="text-neutral-500">Payment</p>
            <p className="font-bold text-[#0D1117] mt-0.5 uppercase">
              {order.payment_method} ({order.payment_status})
            </p>
          </div>
          <div>
            <p className="text-neutral-500">Total Paid</p>
            <p className="font-bold text-[#0D1117] mt-0.5 tabular-nums">
              ₹{order.total.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-display font-bold text-base text-[#0D1117] flex items-center gap-2">
            <Package className="w-4 h-4 text-amber-600" /> Items Ordered
          </h2>
          <div className="divide-y divide-[#F0EDE6] border border-[#E5E2DC] rounded-2xl px-4">
            {order.items.map((item, i) => (
              <div key={i} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#0D1117]">{item.name}</p>
                  <p className="text-xs text-neutral-500">
                    {item.variant} × {item.quantity}
                  </p>
                </div>
                <span className="font-bold tabular-nums">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-sm text-neutral-600 space-y-1">
          <p className="font-bold text-[#0D1117] flex items-center gap-2">
            <Truck className="w-4 h-4 text-amber-600" /> Shipping To
          </p>
          <p>{order.shipping_address.line1}</p>
          {order.shipping_address.line2 && <p>{order.shipping_address.line2}</p>}
          <p>
            {order.shipping_address.city}, {order.shipping_address.state} –{" "}
            {order.shipping_address.pincode}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/track-order?order=${order.order_number}&email=${encodeURIComponent(order.customer_email)}`}
            className="flex-1 py-3 rounded-xl bg-[#0D1117] text-white text-center text-sm font-semibold hover:bg-amber-600 transition-colors"
          >
            Track Order
          </Link>
          <Link
            href="/shop"
            className="flex-1 py-3 rounded-xl border border-[#E5E2DC] text-center text-sm font-semibold hover:bg-[#FAF9F6]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
