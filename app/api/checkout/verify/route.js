import { get } from "@/lib/db";
import { recordPayment } from "@/lib/crm";
import { hmac, razorpay, safeEqualHex } from "@/lib/razorpay";

const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(request) {
  const rp = razorpay();
  if (!rp) return fail("Online payment is not available.", 503);
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = (await request.json().catch(() => null)) || {};
  if (![orderId, paymentId, signature].every((v) => typeof v === "string" && /^\w+$/.test(v))) return fail("Payment details are missing.");
  if (!safeEqualHex(hmac(rp.secret, `${orderId}|${paymentId}`), signature)) return fail("The payment could not be verified.");
  const pay = await get("SELECT * FROM payments WHERE rp_order_id=?", orderId);
  if (!pay) return fail("Order not found.", 404);
  try {
    const p = await rp.api(`payments/${paymentId}`);
    if (p.order_id !== orderId) return fail("The payment does not match the order.");
    if (p.status === "captured") { await recordPayment(pay.booking_id, { amount: p.amount / 100, rpOrder: orderId, rpPayment: paymentId, method: p.method || "razorpay" }); return Response.json({ status: "paid" }); }
    return Response.json({ status: "pending" });
  } catch { return fail("The payment status could not be checked.", 502); }
}
