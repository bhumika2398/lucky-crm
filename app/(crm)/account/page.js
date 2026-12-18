import Link from "next/link";
import { Badge, Card, Empty, PageHead } from "@/components/crm/kit";
import { fmtDate, inr } from "@/lib/format";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { STAGES } from "@/lib/stages";

export const metadata = { title: "My bookings" };
export default async function Page() {
  const u = await requireUser(["customer"]);
  const rows = await all("SELECT * FROM bookings WHERE user_id=? OR (email<>'' AND email=?) ORDER BY id DESC", u.id, u.email);
  return (<><PageHead title={`Hello, ${u.name?.split(" ")[0] || "there"}`} sub="Track every celebration we are planning for you.">
    <Link href="/services" className="rounded-lg border border-brand bg-brand px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-sky">Book another event</Link></PageHead>
    {rows.length ? <div className="grid gap-4 md:grid-cols-2">{rows.map((b) => (
      <Link key={b.id} href={`/account/bookings/${b.id}`} className="block"><Card className="transition hover:-translate-y-0.5 hover:border-brand/40"><div className="flex items-start justify-between gap-3"><div><p className="font-display text-xl font-semibold">{b.event_type || "Event"}</p><p className="text-xs text-brand/60">{b.ref} · {b.event_date ? fmtDate(b.event_date) : "date to be confirmed"}</p></div><Badge v={b.status} /></div>
        <div className="mt-4 h-2 rounded-full bg-brand/10"><div className="h-full rounded-full bg-brand" style={{ width: `${((b.stage + 1) / STAGES.length) * 100}%` }} /></div><p className="mt-2 flex justify-between text-xs"><span className="font-semibold uppercase tracking-wider">{STAGES[b.stage]}</span><span>{inr(b.paid)} of {inr(b.total)} paid</span></p></Card></Link>))}</div>
      : <Empty>No bookings yet. Browse our <Link href="/services" className="underline">services</Link> or <Link href="/packages" className="underline">packages</Link> to start.</Empty>}</>);
}
