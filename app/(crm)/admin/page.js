import Link from "next/link";
import LiveRefresh from "@/components/crm/LiveRefresh";
import { Avatar, Badge, Card, Empty, Icon, PageHead, Stat } from "@/components/crm/kit";
import { requireUser } from "@/lib/auth";
import { liveTick } from "@/lib/crm";
import { all, get, STAGES } from "@/lib/db";
import { fmtDate, inr } from "@/lib/format";

const n = async (sql, ...p) => (await get(sql, ...p)).n ?? 0;
const QUICK = [["New inquiry", "/admin/inquiries?new=1", "inbox", "from-[#be3455] to-[#e8789a]"], ["New booking", "/admin/bookings?new=1", "cal", "from-[#405e76] to-[#7fa9c4]"], ["Issue stock", "/admin/inventory", "box", "from-[#405e76] to-[#0f766e]"], ["Book artist", "/admin/artists", "star", "from-[#6d4aa8] to-[#be3455]"]];

export default async function Dashboard() {
  const me = await requireUser(["admin"]);
  await liveTick(); // reminders and alerts, throttled
  const today = new Date().toISOString().slice(0, 10);
  // All queries are sent together, so the page waits for one round trip instead of seventeen.
  const [total, won, monthsRaw, byStatus, funnel, events, feed, reminders, bookingItems, vendors, partners, live, newInq, openBk, noQuote, collected, balance] = await Promise.all([
    n("SELECT COUNT(*) n FROM inquiries"), n("SELECT COUNT(*) n FROM bookings WHERE status<>'cancelled'"), all("SELECT substr(created_at,1,7) m, SUM(amount) a FROM payments WHERE status='paid' GROUP BY m ORDER BY m DESC LIMIT 6"), all("SELECT status, COUNT(*) c FROM bookings GROUP BY status"),
    Promise.all(["new", "in_progress", "responded", "closed"].map(async (st) => [st, await n("SELECT COUNT(*) n FROM inquiries WHERE status=?", st)])),
    all("SELECT * FROM bookings WHERE status IN ('pending','confirmed') AND event_date>=? ORDER BY event_date LIMIT 5", today), all("SELECT * FROM notifications WHERE audience='admin' ORDER BY id DESC LIMIT 7"), all("SELECT * FROM reminders WHERE status='pending' ORDER BY due_at LIMIT 4"), all("SELECT items FROM bookings WHERE status<>'cancelled'"), all("SELECT v.name, COUNT(b.id) jobs FROM vendors v LEFT JOIN bookings b ON b.vendor_id=v.id AND b.status IN ('pending','confirmed') GROUP BY v.id ORDER BY jobs DESC LIMIT 4"), all("SELECT p.name, COUNT(b.id) bookings, COALESCE(SUM(b.paid),0)*p.commission_pct/100 earned FROM partners p LEFT JOIN bookings b ON b.partner_id=p.id GROUP BY p.id ORDER BY bookings DESC LIMIT 4"), all("SELECT id,ref,name,stage FROM bookings WHERE status IN ('pending','confirmed') ORDER BY stage DESC LIMIT 4"),
    n("SELECT COUNT(*) n FROM inquiries WHERE status='new'"), n("SELECT COUNT(*) n FROM bookings WHERE status IN ('pending','confirmed')"), n("SELECT COUNT(*) n FROM bookings WHERE total IS NULL AND status<>'cancelled'"), n("SELECT COALESCE(SUM(paid),0) n FROM bookings WHERE status<>'cancelled'"), n("SELECT COALESCE(SUM(total-paid),0) n FROM bookings WHERE status IN ('pending','confirmed') AND total IS NOT NULL"),
  ]);
    const months = monthsRaw.reverse();
  const max = Math.max(1, ...months.map((m) => m.a));
  const bTotal = byStatus.reduce((s, x) => s + x.c, 0) || 1;
  const COL = { pending: "#f2b84b", confirmed: "#405e76", completed: "#0f766e", cancelled: "#be3455" };
  let acc = 0; const donut = byStatus.map((s) => { const a = acc, b = acc + (s.c / bTotal) * 100; acc = b; return `${COL[s.status] || "#999"} ${a}% ${b}%`; }).join(",");
          const tally = {}; for (const b of bookingItems) for (const i of JSON.parse(b.items || "[]")) tally[i.name] = (tally[i.name] || 0) + i.qty;
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 5);
        return (<>
    <PageHead title={`Welcome back, ${me.name?.split(" ")[0] || "Admin"}`} sub="Here is what is happening across Oneclickbylucky right now."><LiveRefresh /></PageHead>
    <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">{QUICK.map(([l, h, i, g]) => <Link key={l} href={h} className="glass group flex items-center gap-3 rounded-2xl p-3 transition hover:-translate-y-0.5"><span className={`grid size-10 place-items-center rounded-xl bg-gradient-to-br text-white shadow ${g}`}><Icon n={i} className="size-5" /></span><span className="text-sm font-semibold leading-tight">{l}</span></Link>)}</div>
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat accent="rose" label="New inquiries" value={newInq} icon="inbox" hint="Reply within 2 hours" />
      <Stat accent="blue" label="Open bookings" value={openBk} icon="cal" hint={`${noQuote} awaiting a quote`} />
      <Stat accent="teal" label="Collected" value={inr(collected)} icon="card" hint="All payments received" />
      <Stat accent="amber" label="Balance outstanding" value={inr(balance)} icon="tag" />
    </div>
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title="Collections by month" className="lg:col-span-2">
        {months.length ? <div className="flex h-52 items-end gap-3">{months.map((m, i) => <div key={m.m} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"><span className="text-[11px] font-semibold">{inr(m.a)}</span><div className="w-full max-w-24 rounded-t-xl bg-gradient-to-t from-[#470105] via-[#be3455] to-[#e8789a] shadow-lg" style={{ height: `${Math.max(6, (m.a / max) * 75)}%`, opacity: 0.6 + i * 0.08 }} /><span className="text-[11px] text-brand/60">{m.m}</span></div>)}</div> : <Empty>Payments will chart here.</Empty>}
      </Card>
      <Card title="Bookings by status">
        <div className="flex items-center gap-5"><div className="relative size-32 shrink-0 rounded-full" style={{ background: `conic-gradient(${donut || "#ddd 0 100%"})` }}><div className="absolute inset-4 grid place-items-center rounded-full bg-white/90 font-display text-2xl font-semibold">{bTotal === 1 && !byStatus.length ? 0 : bTotal}</div></div>
          <ul className="space-y-1.5 text-sm">{byStatus.map((s) => <li key={s.status} className="flex items-center gap-2"><i className="size-3 rounded-full" style={{ background: COL[s.status] }} /><span className="capitalize">{s.status}</span><b className="ml-auto pl-3">{s.c}</b></li>)}</ul></div>
      </Card>
      <Card title="Live order tracking" action={<Link href="/admin/tracking" className="text-xs font-semibold underline">Open board</Link>}>
        {live.length ? <ul className="space-y-3">{live.map((b) => <li key={b.id}><Link href={`/admin/bookings/${b.id}`} className="block"><p className="flex justify-between text-sm"><b>{b.name}</b><span className="text-xs text-brand/60">{b.ref}</span></p><div className="mt-1 h-2 rounded-full bg-brand/10"><div className="h-full rounded-full bg-gradient-to-r from-[#405e76] to-[#0f766e]" style={{ width: `${((b.stage + 1) / STAGES.length) * 100}%` }} /></div><p className="mt-0.5 text-[11px] uppercase tracking-wider text-brand/60">{STAGES[b.stage]}</p></Link></li>)}</ul> : <Empty>No active orders.</Empty>}
      </Card>
      <Card title="Inquiry pipeline">
        {funnel.map(([s, c]) => <div key={s} className="mb-3 flex items-center gap-3"><span className="w-28"><Badge v={s} /></span><div className="h-2.5 flex-1 rounded-full bg-brand/10"><div className="h-full rounded-full bg-gradient-to-r from-[#470105] to-[#be3455]" style={{ width: `${Math.min(100, c * 14)}%` }} /></div><b className="w-6 text-right text-sm">{c}</b></div>)}
        <Link href="/admin/inquiries" className="text-xs font-semibold underline">Manage inquiries</Link>
      </Card>
      <Card title="Top booked items">{top.length ? <ol className="space-y-2.5">{top.map(([name, c], i) => <li key={name} className="flex items-center gap-3 text-sm"><span className="grid size-6 place-items-center rounded-full bg-brand font-display text-xs text-sky">{i + 1}</span><span className="min-w-0 flex-1 truncate">{name}</span><b>{c}×</b></li>)}</ol> : <Empty>No bookings yet.</Empty>}</Card>
      <Card title="Live activity" action={<Link href="/admin/notifications" className="text-xs font-semibold underline">All</Link>} className="lg:row-span-2">
        {feed.length ? <ul className="space-y-3">{feed.map((f) => <li key={f.id} className="flex gap-3"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#be3455]" /><div className="min-w-0"><p className="text-sm font-semibold leading-tight">{f.title}</p><p className="truncate text-xs text-brand/60">{f.body} · {fmtDate(f.created_at)}</p></div></li>)}</ul> : <Empty>No activity yet.</Empty>}
      </Card>
      <Card title="Upcoming events" className="lg:col-span-2" action={<Link href="/admin/bookings" className="text-xs font-semibold underline">All bookings</Link>}>
        {events.length ? <ul className="divide-y divide-white/60">{events.map((b) => <li key={b.id}><Link href={`/admin/bookings/${b.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white/60"><Avatar name={b.name} /><div className="min-w-0 flex-1"><p className="font-semibold">{b.name} · {b.event_type || "Event"}</p><p className="truncate text-xs text-brand/60">{fmtDate(b.event_date)} · {b.venue || "venue TBC"}</p></div><Badge v={b.status} /></Link></li>)}</ul> : <Empty>No upcoming events.</Empty>}
      </Card>
      <Card title="Reminders due soon" action={<Link href="/admin/notifications?new=1" className="text-xs font-semibold underline">Add</Link>}>
        {reminders.length ? <ul className="space-y-2.5">{reminders.map((r) => <li key={r.id} className="flex gap-3 text-sm"><Icon n="clock" className="mt-0.5 size-4 shrink-0 text-[#6d4aa8]" /><div><p className="font-semibold leading-tight">{r.title}</p><p className="text-xs text-brand/60">{r.due_at.replace("T", " ")} · {r.audience}{r.repeat !== "none" && ` · ${r.repeat}`}</p></div></li>)}</ul> : <Empty>Nothing scheduled.</Empty>}
      </Card>
      <Card title="Vendor workload">{vendors.map((v) => <p key={v.name} className="mb-2 flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Avatar name={v.name} className="size-7" />{v.name}</span><b>{v.jobs} active</b></p>)}{!vendors.length && <Empty>No vendors.</Empty>}</Card>
      <Card title="Partner leaderboard">{partners.map((p) => <p key={p.name} className="mb-2 flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Avatar name={p.name} className="size-7" />{p.name}</span><span><b>{p.bookings}</b> bookings · {inr(Math.round(p.earned))}</span></p>)}{!partners.length && <Empty>No partners.</Empty>}</Card>
    </div>
  </>);
}
