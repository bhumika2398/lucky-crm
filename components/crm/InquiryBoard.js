"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Badge, btnLine, btnPrimary, Card, Empty, fmtDate, Icon, input, Modal } from "./kit";
import { INQUIRY_STATUSES } from "@/lib/resources";

export default function InquiryBoard({ initial, openNew = false }) {
  const r = useRouter(); const [rows, setRows] = useState(initial); const [f, setF] = useState("all"); const [q, setQ] = useState(""); const [open, setOpen] = useState(null); const [adding, setAdding] = useState(openNew); const [err, setErr] = useState("");
  const shown = rows.filter((x) => (f === "all" || x.status === f) && (!q || `${x.name} ${x.phone} ${x.email} ${x.event_type} ${x.ref}`.toLowerCase().includes(q.toLowerCase())));
  const count = (s) => rows.filter((x) => s === "all" || x.status === s).length;
  const patch = (id, p) => setRows((rs) => rs.map((x) => (x.id === id ? { ...x, ...p } : x)));
  async function save(id, p) { patch(id, p); try { await api("/api/crm", { action: "inquiry.update", id, ...p }); } catch (e) { alert(e.message); r.refresh(); } }
  async function toBooking(x) { try { const d = await api("/api/crm", { action: "inquiry.toBooking", id: x.id }); r.push(`/admin/bookings/${d.id}`); } catch (e) { alert(e.message); } }
  async function del(x) { if (!confirm("Delete this inquiry?")) return; await api("/api/crm", { action: "inquiry.delete", id: x.id }); setRows((rs) => rs.filter((y) => y.id !== x.id)); setOpen(null); }
  const cur = rows.find((x) => x.id === open);
  const wa = (x) => `https://wa.me/91${String(x.phone).replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Hi ${x.name}, thank you for contacting Oneclickbylucky about your ${x.event_type || "event"}.`)}`;
  return (<>
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {[["all", "All"], ...INQUIRY_STATUSES].map(([k, l]) => <button key={k} onClick={() => setF(k)} className={`rounded-full border px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider ${f === k ? "border-brand bg-brand text-sky" : "border-brand/30 bg-white"}`}>{l} <span className="opacity-60">{count(k)}</span></button>)}
      <input className={`${input} ml-auto max-w-xs`} placeholder="Search name, phone, ref…" value={q} onChange={(e) => setQ(e.target.value)} />
      <button onClick={() => setAdding(true)} className={btnPrimary}><Icon n="plus" className="size-4" />New inquiry</button>
    </div>
    <Card className="overflow-hidden !p-0">{shown.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
      <thead className="bg-brand/5 text-[11px] uppercase tracking-widest text-brand/70"><tr>{["Received", "Customer", "Event", "Source", "Status", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
      <tbody>{shown.map((x) => <tr key={x.id} className="cursor-pointer border-t border-brand/10 hover:bg-sky/10" onClick={() => setOpen(x.id)}>
        <td className="px-4 py-3 text-xs">{fmtDate(x.created_at)}<br /><span className="text-brand/50">{x.ref}</span></td>
        <td className="px-4 py-3"><b>{x.name}</b><br /><span className="text-xs text-brand/60">{x.phone}</span></td>
        <td className="px-4 py-3">{x.event_type || "—"}<br /><span className="text-xs text-brand/60">{x.event_date ? fmtDate(x.event_date) : "date open"}</span></td>
        <td className="px-4 py-3 text-xs uppercase tracking-wider">{x.partner ? `Partner: ${x.partner}` : x.source}</td>
        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}><select value={x.status} onChange={(e) => save(x.id, { status: e.target.value })} className={`${input} !w-auto !py-1.5`} aria-label="Status">{INQUIRY_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></td>
        <td className="px-4 py-3 text-right"><Icon n="eye" className="size-4" /></td></tr>)}</tbody></table></div> : <div className="p-5"><Empty>No inquiries here.</Empty></div>}</Card>
    {adding && <Modal title="New inquiry" onClose={() => setAdding(false)}><form className="grid gap-3 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); try { await api("/api/crm", { action: "inquiry.create", ...Object.fromEntries(new FormData(e.target)) }); setAdding(false); r.refresh(); location.reload(); } catch (x) { setErr(x.message); } }}>
      {[["name", "Customer name", "text", 1], ["phone", "Phone", "tel", 1], ["email", "Email", "email"], ["event_date", "Event date", "date"], ["venue", "Venue", "text"]].map(([k, l, t, req]) => <label key={k} className="block text-xs font-semibold uppercase tracking-wider text-brand/70">{l}{req && " *"}<input name={k} type={t} required={!!req} className={`${input} mt-1`} /></label>)}
      <label className="block text-xs font-semibold uppercase tracking-wider text-brand/70">Event type<select name="event_type" className={`${input} mt-1`}>{["Wedding", "Birthday", "Family Ceremony", "Corporate", "Festival", "Other"].map((o) => <option key={o}>{o}</option>)}</select></label>
      <label className="block text-xs font-semibold uppercase tracking-wider text-brand/70 sm:col-span-2">Message<textarea name="message" rows={3} className={`${input} mt-1`} /></label>
      {err && <p className="rounded-lg bg-brand/10 p-3 text-sm sm:col-span-2">{err}</p>}<div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setAdding(false)} className={btnLine}>Cancel</button><button className={btnPrimary}>Add inquiry</button></div></form></Modal>}
    {cur && <Modal title={`Inquiry ${cur.ref}`} onClose={() => setOpen(null)} wide>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1 text-sm"><p className="text-xl font-semibold">{cur.name}</p><p>{cur.phone}{cur.email && ` · ${cur.email}`}</p><p>{cur.event_type || "Event"} · {cur.event_date ? fmtDate(cur.event_date) : "date open"}</p><p>{cur.venue || "Venue not given"}</p><p className="mt-3 whitespace-pre-wrap rounded-xl bg-brand/5 p-3">{cur.message || "No message."}</p><p className="pt-2 text-xs text-brand/60">Received {fmtDate(cur.created_at)} via {cur.partner ? `partner ${cur.partner}` : cur.source}</p></div>
        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider">Status<select className={`${input} mt-1`} value={cur.status} onChange={(e) => save(cur.id, { status: e.target.value })}>{INQUIRY_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="block text-xs font-semibold uppercase tracking-wider">Assigned to<input className={`${input} mt-1`} defaultValue={cur.assigned_to || ""} onBlur={(e) => e.target.value !== (cur.assigned_to || "") && save(cur.id, { assigned_to: e.target.value })} placeholder="Team member" /></label>
          <label className="block text-xs font-semibold uppercase tracking-wider">Internal notes<textarea rows={4} className={`${input} mt-1`} defaultValue={cur.notes || ""} onBlur={(e) => e.target.value !== (cur.notes || "") && save(cur.id, { notes: e.target.value })} placeholder="Call notes, budget, follow-up date…" /></label>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2"><a href={wa(cur)} target="_blank" rel="noopener noreferrer" className={btnLine}>WhatsApp</a><a href={`tel:${cur.phone}`} className={btnLine}>Call</a><button onClick={() => del(cur)} className={btnLine}>Delete</button><button onClick={() => toBooking(cur)} className={btnPrimary}>Convert to booking</button></div>
    </Modal>}
  </>);
}
