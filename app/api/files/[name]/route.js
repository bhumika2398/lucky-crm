import { get } from "@/lib/db";

export async function GET(_req, { params }) {
  const { name } = await params;
  const f = await get("SELECT type,data FROM files WHERE name=?", String(name).slice(0, 80));
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(f.data, { headers: { "Content-Type": f.type, "Cache-Control": "public, max-age=86400, immutable" } });
}
