import { randomBytes } from "node:crypto";
import { apiUser } from "@/lib/auth";
import { run } from "@/lib/db";

// Images are stored in the database (Supabase Postgres), so they survive redeploys and work on any host.
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
export async function POST(req) {
  if (!(await apiUser(["admin"]))) return Response.json({ error: "Not allowed" }, { status: 401 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!file || typeof file === "string") return Response.json({ error: "No file" }, { status: 400 });
  const ext = EXT[file.type];
  if (!ext) return Response.json({ error: "Upload a JPG, PNG, WebP or GIF image." }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return Response.json({ error: "Image must be under 4 MB." }, { status: 400 });
  const name = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}${ext}`;
  await run("INSERT INTO files(name,type,data) VALUES(?,?,?)", name, file.type, Buffer.from(await file.arrayBuffer()));
  return Response.json({ url: `/api/files/${name}` });
}
