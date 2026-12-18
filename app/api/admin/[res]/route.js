import { revalidatePath } from "next/cache";
import { apiUser } from "@/lib/auth";
import { create, list } from "@/lib/crud";
import { resources } from "@/lib/resources";

export async function GET(req, { params }) {
  const { res } = await params;
  if (!(await apiUser(["admin"]))) return Response.json({ error: "Not allowed" }, { status: 401 });
  if (!resources[res]) return Response.json({ error: "Unknown" }, { status: 404 });
  return Response.json({ rows: list(res, new URL(req.url).searchParams.get("q") || "") });
}
export async function POST(req, { params }) {
  const { res } = await params;
  if (!(await apiUser(["admin"]))) return Response.json({ error: "Not allowed" }, { status: 401 });
  if (!resources[res]) return Response.json({ error: "Unknown" }, { status: 404 });
  try {
    const row = create(res, await req.json());
    revalidatePath("/", "layout");
    return Response.json({ row });
  } catch (e) { return Response.json({ error: /UNIQUE/.test(e.message) ? "That value already exists." : e.message }, { status: e.status || 400 }); }
}
