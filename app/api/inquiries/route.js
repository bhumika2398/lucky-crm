import { createInquiry } from "@/lib/crm";
import { get } from "@/lib/db";

const hits = (globalThis.__inqHits ??= new Map());
export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: "Could not read the form." }, { status: 400 });
  if (b.website) return Response.json({ ok: true }); // honeypot: bots fill hidden fields
  const ip = req.headers.get("x-forwarded-for") || "local";
  const recent = (hits.get(ip) || []).filter((t) => Date.now() - t < 10 * 60e3);
  if (recent.length >= 5) return Response.json({ error: "Too many requests. Please call or WhatsApp us." }, { status: 429 });
  hits.set(ip, [...recent, Date.now()]);
  try {
    const partner = b.ref ? await get("SELECT id FROM partners WHERE referral_code=? AND status='active'", String(b.ref).toUpperCase()) : null;
    return Response.json({ ok: true, ref: await createInquiry(b, partner?.id ?? null) });
  } catch (e) { return Response.json({ error: e.message }, { status: e.status || 500 }); }
}
