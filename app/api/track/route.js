import { get } from "@/lib/db";
import { trackingFor } from "@/lib/crm";
import { currentUser } from "@/lib/auth";
import { ready } from "@/lib/store";

// Live tracking: guests need booking reference + phone; signed-in customers can read their own bookings.
export async function GET(req) {
  await ready();
  const u = new URL(req.url).searchParams;
  const ref = String(u.get("ref") || "").trim().toUpperCase();
  const phone = String(u.get("phone") || "").replace(/\D/g, "").slice(-10);
  const b = await get("SELECT * FROM bookings WHERE ref=?", ref);
  const me = await currentUser();
  const ok = b && ((me && (me.role === "admin" || b.user_id === me.id)) || (phone.length === 10 && String(b.phone).replace(/\D/g, "").endsWith(phone)));
  if (!ok) return Response.json({ error: "We could not find that booking. Check the reference and phone number." }, { status: 404 });
  return Response.json(await trackingFor(b));
}
