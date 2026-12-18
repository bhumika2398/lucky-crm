import { applyDiscount } from "@/lib/crm";
import { getCatalog } from "@/lib/store";

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const { total } = getCatalog().summarise(Array.isArray(b.lines) ? b.lines.slice(0, 50) : []);
  const r = applyDiscount(b.code, total);
  return Response.json(r.error ? { error: r.error } : { amount: r.amount, code: r.code, title: r.title });
}
