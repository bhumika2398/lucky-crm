import { revalidatePath } from "next/cache";
import { apiUser } from "@/lib/auth";
import { copy, remove, update } from "@/lib/crud";
import { resources } from "@/lib/resources";

async function guard(params) {
  const { res, id } = await params;
  if (!(await apiUser(["admin"]))) return [null, Response.json({ error: "Not allowed" }, { status: 401 })];
  if (!resources[res]) return [null, Response.json({ error: "Unknown" }, { status: 404 })];
  return [{ res, id: Number(id) }, null];
}
const wrap = (fn) => async (req, ctx) => {
  const [p, err] = await guard(ctx.params); if (err) return err;
  try { const out = await fn(p, req); revalidatePath("/", "layout"); return Response.json(out); }
  catch (e) { return Response.json({ error: /UNIQUE|duplicate key/i.test(e.message) ? "That value already exists." : e.message }, { status: e.status || 400 }); }
};
export const PUT = wrap(async (p, req) => ({ row: await update(p.res, p.id, await req.json()) }));
export const DELETE = wrap(async (p) => { await remove(p.res, p.id); return { ok: true }; });
export const POST = wrap(async (p) => ({ row: await copy(p.res, p.id) })); // duplicate
