import { runReminders } from "@/lib/crm";

// Call daily from any scheduler: GET /api/cron?key=CRON_SECRET
export async function GET(req) {
  if (!process.env.CRON_SECRET || new URL(req.url).searchParams.get("key") !== process.env.CRON_SECRET) return Response.json({ error: "No" }, { status: 401 });
  await runReminders();
  return Response.json({ ok: true });
}
