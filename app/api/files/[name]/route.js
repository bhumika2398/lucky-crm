import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "@/lib/db";

const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };
export async function GET(_req, { params }) {
  const { name } = await params;
  const file = path.basename(name);
  const type = TYPES[path.extname(file).toLowerCase()];
  const full = path.join(DATA_DIR, "uploads", file);
  if (!type || !fs.existsSync(full)) return new Response("Not found", { status: 404 });
  return new Response(fs.readFileSync(full), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600" } });
}
