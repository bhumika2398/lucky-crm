import Link from "next/link";
import LiveRefresh from "@/components/crm/LiveRefresh";
import { Badge, btnLine, Card, Empty, PageHead, Stat } from "@/components/crm/kit";
import { requireUser } from "@/lib/auth";
import { all, STAGES } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { artistDays, localDay, outstanding, stockItems } from "@/lib/ops";

export const metadata = { title: "Today" };
export default async function Staff() {
  const me = await requireUser(["staff"]);
  const today = localDay(), end = localDay(14);
  const events = await all("SELECT id,ref,name,phone,event_type,event_date,venue,stage,status FROM bookings WHERE status IN ('pending','confirmed') AND event_date>=? AND event_date<=? ORDER BY event_date", today, end);
  const out = await outstanding(), acts = (await artistDays()).filter((d) => d.status !== "cancelled"), low = (await stockItems()).filter((i) => i.available <= i.min_qty);
  return (<>
    <PageHead title={`Hello, ${me.name?.split(" ")[0] || "team"}`} sub="Your events for the next two weeks."><LiveRefresh /></PageHead>
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat accent="blue" label="Events in 14 days" value={events.length} icon="cal" />
      <Stat accent="violet" label="Artists today" value={acts.filter((d) => d.date === today).length} icon="star" />
      <Stat accent="teal" label="Loads out" value={out.length} icon="truck" />
      <Stat accent="rose" label="Low stock items" value={low.length} icon="box" />
    </div>
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">{events.length ? events.map((b) => (
        <Card key={b.id} title={`${fmtDate(b.event_date)} · ${b.event_type || "Event"}`} action={<Badge v={b.status} />}>
          <p className="font-semibold">{b.name} · {b.phone}</p><p className="text-sm text-brand/70">{b.venue || "Venue to be confirmed"} · {b.ref} · {STAGES[b.stage]}</p>
          <div className="mt-3 grid gap-3 border-t border-brand/10 pt-3 text-sm sm:grid-cols-2">
            <div><p className="text-[11px] font-semibold uppercase tracking-widest text-brand/60">Items issued</p>{out.filter((o) => o.booking_id === b.id).map((o) => <p key={o.item_id}>{o.qty} × {o.item}</p>)}{!out.some((o) => o.booking_id === b.id) && <p className="text-brand/50">Nothing issued yet</p>}</div>
            <div><p className="text-[11px] font-semibold uppercase tracking-widest text-brand/60">Artists</p>{acts.filter((d) => d.booking_id === b.id).map((d) => <p key={d.id}>{d.artist} {d.time_slot && `· ${d.time_slot}`}</p>)}{!acts.some((d) => d.booking_id === b.id) && <p className="text-brand/50">None booked</p>}</div>
          </div>
        </Card>)) : <Card><Empty>No events in the next two weeks.</Empty></Card>}</div>
      <Card title="Restock needed" action={<Link href="/staff/inventory" className={btnLine}>Inventory</Link>}>{low.length ? <ul className="space-y-2 text-sm">{low.map((i) => <li key={i.id} className="flex justify-between gap-2"><span>{i.name}</span><b className="text-[#be3455]">{i.available} {i.unit}</b></li>)}</ul> : <Empty>All stocked.</Empty>}</Card>
    </div>
  </>);
}
