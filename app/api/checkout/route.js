import { createPaymentOrder, makeBooking } from "@/lib/crm";
import { currentUser } from "@/lib/auth";
import { get } from "@/lib/db";
import { razorpay } from "@/lib/razorpay";

const fail = (error, status = 400) => Response.json({ error }, { status });

// Creates a booking in the CRM first (so nothing is lost), then, if enabled, a Razorpay order for it.
export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.lines) || !body.lines.length || body.lines.length > 50) return fail("Your cart could not be read.");
  const c = body.customer || {};
  if (!String(c.name || "").trim() || String(c.phone || "").replace(/\D/g, "").length < 10) return fail("Please enter your name and a valid phone number.");
  try {
    const me = await currentUser();
    const partner = body.ref ? await get("SELECT id FROM partners WHERE referral_code=? AND status='active'", String(body.ref).toUpperCase()) : null;
    const booking = await makeBooking(c, body.lines.filter(Boolean), body.code, { userId: me?.role === "customer" ? me.id : null, partnerId: partner?.id ?? null });
    const out = { ref: booking.ref, bookingId: booking.id, total: booking.total, discount: booking.discount, needsQuote: booking.total == null };
    if (body.pay && razorpay() && booking.total != null) Object.assign(out, await createPaymentOrder(booking, body.mode === "full" ? "full" : "advance"));
    return Response.json(out);
  } catch (e) { return fail(e.message || "Could not create your booking.", e.status || 502); }
}
