import { get } from "@/lib/db";
import { recordPayment } from "@/lib/crm";
import { hmac, safeEqualHex } from "@/lib/razorpay";

// Razorpay webhook: set the URL to https://YOUR-SITE/api/razorpay and the secret as RAZORPAY_WEBHOOK_SECRET.
// Subscribe to payment.captured and order.paid.
export async function POST(req) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: "Webhook not configured" }, { status: 503 });
  const raw = await req.text();
  if (!safeEqualHex(hmac(secret, raw), req.headers.get("x-razorpay-signature"))) return Response.json({ error: "Bad signature" }, { status: 400 });
  const ev = JSON.parse(raw);
  const p = ev.payload?.payment?.entity;
  if (p && (ev.event === "payment.captured" || ev.event === "order.paid")) {
    const pay = await get("SELECT * FROM payments WHERE rp_order_id=?", p.order_id);
    if (pay) await recordPayment(pay.booking_id, { amount: p.amount / 100, rpOrder: p.order_id, rpPayment: p.id, method: p.method || "razorpay" });
  }
  return Response.json({ ok: true });
}
