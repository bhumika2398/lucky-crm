"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { api, Avatar, Badge, btnLine, btnPrimary, Card, Empty, Field, Icon, input, inr, Modal } from "./kit";
import { STAGES } from "@/lib/stages";
import { fmtDate } from "@/lib/format";

export default function BookingsView({ rows, items, openNew }) {
  const r = useRouter(); const [f, setF] = useState("all"); const [q, setQ] = useState(""); const [adding, setAdding] = useState(openNew);
  const shown = useMemo(() => rows.filter((b) => (f === "all" || b.status === f) && (!q || `${b.ref} ${b.name} ${b.phone} ${b.event_type}`.toLowerCase().includes(q.toLowerCase()))), [rows, f, q]);
  return (<>
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {["all", "pending", "confirmed", "completed", "cancelled"].map((s) => <button key={s} onClick={() => setF(s)} className={`rounded-full border px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider ${f === s ? "border-brand bg-brand text-sky shadow-lg" : "border-white/80 bg-white/60 backdrop-blur"}`}>{s} ({rows.filter((b) => s === "all" || b.status === s).length})</button>)}
      <input className={`${input} ml-auto max-w-xs`} placeholder="Search ref, name, phone…" value={q} onChange={(e) => setQ(e.target.value)} />
      <button onClick={() => setAdding(true)} className={btnPrimary}><Icon n="plus" className="size-4" />New booking</button>
    </div>
    <Card className="overflow-hidden !p-0">{shown.length ? <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-sm"><thead className="text-[11px] uppercase tracking-widest text-brand/60"><tr>{["Booking", "Customer", "Event", "Progress", "Total", "Paid", "Vendor", "Status"].map((h) => <th key={h} className="px-4 py-3.5">{h}</th>)}</tr></thead>
      <tbody>{shown.map((b) => <tr key={b.id} className="border-t border-white/70 hover:bg-white/50"><td className="px-4 py-3"><Link href={`/admin/bookings/${b.id}`} className="font-semibold underline">{b.ref}</Link></td>
        <td className="px-4 py-3"><span className="flex items-center gap-2.5"><Avatar name={b.name} className="size-8" /><span><b className="block leading-tight">{b.name}</b><span className="text-xs text-brand/60">{b.phone}</span></span></span></td>
        <td className="px-4 py-3">{b.event_type || "—"}<br /><span className="text-xs text-brand/60">{b.event_date ? fmtDate(b.event_date) : "date open"}</span></td>
        <td className="min-w-36 px-4 py-3"><div className="h-2 rounded-full bg-brand/10"><div className="h-full rounded-full bg-gradient-to-r from-[#405e76] to-[#0f766e]" style={{ width: `${((b.stage + 1) / STAGES.length) * 100}%` }} /></div><span className="text-[11px] uppercase tracking-wider text-brand/60">{STAGES[b.stage]}</span></td>
        <td className="px-4 py-3 font-semibold">{inr(b.total)}</td><td className="px-4 py-3">{inr(b.paid)}</td><td className="px-4 py-3 text-xs">{b.vendor || "—"}</td><td className="px-4 py-3"><Badge v={b.status} /></td></tr>)}</tbody></table></div> : <div className="p-5"><Empty>No bookings match.</Empty></div>}</Card>
    {adding && <NewBooking items={items} onClose={() => setAdding(false)} onDone={(id) => r.push(`/admin/bookings/${id}`)} />}
  </>);
}

function NewBooking({ items, onClose, onDone }) {
  const [v, setV] = useState({ event_type: "Wedding" }); const [lines, setLines] = useState([]); const [pick, setPick] = useState(""); const [code, setCode] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const s = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const total = lines.reduce((t, l) => (t == null || l.price == null ? null : t + l.price * l.qty), 0);
  async function go(e) { e.preventDefault(); setBusy(true); setErr(""); try { const d = await api("/api/crm", { action: "booking.create", ...v, code, lines: lines.map((l) => ({ id: l.id, qty: l.qty })) }); onDone(d.id); } catch (x) { setErr(x.message); setBusy(false); } }
  return (
    <Modal title="New booking" onClose={onClose} wide><form onSubmit={go} className="grid gap-3 sm:grid-cols-2">
      <Field label="Customer name *"><input required className={`${input} mt-1`} onChange={s("name")} /></Field><Field label="Phone *"><input required type="tel" className={`${input} mt-1`} onChange={s("phone")} /></Field>
      <Field label="Email"><input type="email" className={`${input} mt-1`} onChange={s("email")} /></Field><Field label="Event type"><select className={`${input} mt-1`} value={v.event_type} onChange={s("event_type")}>{["Wedding", "Birthday", "Family Ceremony", "Corporate", "Festival", "Other"].map((o) => <option key={o}>{o}</option>)}</select></Field>
      <Field label="Event date"><input type="date" className={`${input} mt-1`} onChange={s("event_date")} /></Field><Field label="Venue"><input className={`${input} mt-1`} onChange={s("venue")} /></Field>
      <div className="sm:col-span-2"><Field label="Add items"><div className="mt-1 flex gap-2"><select className={input} value={pick} onChange={(e) => setPick(e.target.value)}><option value="">Choose a package, service, add-on or activity…</option>{items.map((i) => <option key={i.id} value={i.id}>{i.kind} · {i.name} · {inr(i.price)}</option>)}</select><button type="button" disabled={!pick} onClick={() => { const it = items.find((i) => i.id === pick); setLines((l) => (l.some((x) => x.id === pick) ? l.map((x) => (x.id === pick ? { ...x, qty: x.qty + 1 } : x)) : [...l, { ...it, qty: 1 }])); setPick(""); }} className={btnLine}>Add</button></div></Field>
        {lines.length > 0 && <ul className="mt-2 divide-y divide-white/70 rounded-2xl bg-white/50 text-sm">{lines.map((l) => <li key={l.id} className="flex items-center gap-3 px-3 py-2"><span className="min-w-0 flex-1 truncate">{l.name}</span><input type="number" min="1" value={l.qty} onChange={(e) => setLines(lines.map((x) => (x.id === l.id ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)))} className="w-16 rounded-lg border border-white/80 bg-white/70 px-2 py-1" /><b className="w-24 text-right">{inr(l.price == null ? null : l.price * l.qty)}</b><button type="button" onClick={() => setLines(lines.filter((x) => x.id !== l.id))} aria-label="Remove"><Icon n="x" className="size-4" /></button></li>)}<li className="flex justify-between px-3 py-2 font-semibold"><span>Estimated total</span><span>{inr(total)}</span></li></ul>}</div>
      <Field label="Coupon code"><input className={`${input} mt-1`} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /></Field><Field label="Notes"><input className={`${input} mt-1`} onChange={s("notes")} /></Field>
      {err && <p className="rounded-lg bg-brand/10 p-3 text-sm sm:col-span-2">{err}</p>}<div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className={btnLine}>Cancel</button><button disabled={busy} className={btnPrimary}>{busy ? "Creating…" : "Create booking"}</button></div>
    </form></Modal>
  );
}
