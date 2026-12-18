import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { apiUser } from "@/lib/auth";
import { DATA_DIR } from "@/lib/db";

// Local disk storage. For production on a serverless host, replace with Cloudinary/S3 here.
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
export async function POST(req) {
  if (!(await apiUser(["admin"]))) return Response.json({ error: "Not allowed" }, { status: 401 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!file || typeof file === "string") return Response.json({ error: "No file" }, { status: 400 });
  const ext = EXT[file.type];
  if (!ext) return Response.json({ error: "Upload a JPG, PNG, WebP or GIF image." }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return Response.json({ error: "Image must be under 8 MB." }, { status: 400 });
  const name = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}${ext}`;
  fs.mkdirSync(path.join(DATA_DIR, "uploads"), { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, "uploads", name), Buffer.from(await file.arrayBuffer()));
  return Response.json({ url: `/api/files/${name}` });
}
