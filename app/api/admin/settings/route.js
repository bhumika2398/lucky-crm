import { apiUser } from "@/lib/auth";
import { setSetting } from "@/lib/db";

export async function POST(req) {
  if (!(await apiUser(["admin"]))) return Response.json({ error: "Not allowed" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const n = Math.round(Number(b.advance_percent));
  if (!(n >= 1 && n <= 100)) return Response.json({ error: "Enter a percentage from 1 to 100." }, { status: 400 });
  await setSetting("advance_percent", n);
  return Response.json({ ok: true });
}
