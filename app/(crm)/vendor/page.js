import VendorJobs from "@/components/crm/VendorJobs";
import { Empty, PageHead, Stat } from "@/components/crm/kit";
import { requireUser } from "@/lib/auth";
import { all, get } from "@/lib/db";

export const metadata = { title: "My jobs" };
export default async function Page() {
  const u = await requireUser(["vendor"]);
  const v = await get("SELECT * FROM vendors WHERE user_id=?", u.id);
  if (!v) return <><PageHead title="My jobs" /><Empty>Your login is not linked to a vendor profile yet. Ask the admin to use this email ({u.email}) on your vendor record.</Empty></>;
  const jobs = await all("SELECT id,ref,event_type,event_date,venue,guests,items,notes,stage,status FROM bookings WHERE vendor_id=? AND status<>'cancelled' ORDER BY event_date", v.id);
  const upcoming = jobs.filter((j) => j.status !== "completed").length;
  return (<><PageHead title={`Hello, ${v.name}`} sub="Jobs assigned to you by Oneclickbylucky. Customer contact details are shared by the team." />
    <div className="mb-6 grid gap-4 sm:grid-cols-3"><Stat label="Active jobs" value={upcoming} icon="truck" /><Stat label="Completed" value={jobs.length - upcoming} icon="check" /><Stat label="Rating" value={`${v.rating}/5`} icon="star" /></div>
    <VendorJobs jobs={jobs.map((j) => ({ ...j, items: JSON.parse(j.items || "[]").map((i) => ({ name: i.name, qty: i.qty, note: i.note })) }))} /></>);
}
