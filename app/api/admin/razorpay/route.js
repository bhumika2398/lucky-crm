import { apiUser } from "@/lib/auth";
import { razorpay } from "@/lib/razorpay";

// Used by the Payments page to show whether the configured Razorpay keys really work.
export async function GET() {
  if (!(await apiUser(["admin"]))) return Response.json({ error: "Not allowed" }, { status: 401 });
  const rp = razorpay();
  if (!rp) return Response.json({ ok: false, reason: "Razorpay is not configured. Add the keys to .env.local and set PAYMENTS_ENABLED=true." });
  try { await rp.api("payments?count=1"); return Response.json({ ok: true, key: `${rp.key.slice(0, 8)}…${rp.key.slice(-4)}`, mode: rp.key.startsWith("rzp_live") ? "live" : "test" }); }
  catch (e) { return Response.json({ ok: false, reason: "Razorpay rejected the credentials or could not be reached.", key: `${rp.key.slice(0, 8)}…` }); }
}
