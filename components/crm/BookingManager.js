"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Badge, btnLine, btnPrimary, Card, fmtDate, Field, input, inr, PageHead } from "./kit";
import { Progress, Timeline } from "./Tracker";
import { BOOKING_STATUSES } from "@/lib/resources";

export default function BookingManager({ booking: b, tracking: t, payments, vendors, partners }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [note, setNote] = useState(""); const [stage, setStage] = useState(Math.min(t.stage + 1, t.stages.length - 1));
  const [pay, setPay] = useState({ amount: "", method: "cash", note: "" });
  async function act(body) { setBusy(true); setErr(""); try { await api("/api/crm", { id: b.id, ...body }); r.refresh(); return true; } catch (e) { setErr(e.message); } finally { setBusy(false); } }
  const balance = b.total == null ? null : Math.max(0, b.total - b.paid);
  return (<>
    <PageHead title={b.ref} sub={`${b.name} · ${b.phone}${b.email ? ` · ${b.email}` : ""}`}><Badge v={b.status} /><button className={btnLine} onClick={async () => { if (confirm("Delete this booking and its history?") && (await act({ action: "booking.delete" }))) r.push("/admin/bookings"); }}>Delete</button></PageHead>
    {err && <p role="alert" className="mb-4 rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
    <Card title="Live tracking" className="mb-6"><Progress stages={t.stages} stage={b.stage} cancelled={b.status === "cancelled"} />
      <div className="mt-6 grid gap-3 border-t border-brand/10 pt-5 sm:grid-cols-[200px_1fr_auto]"><select className={input} value={stage} onChange={(e) => setStage(Number(e.target.value))} aria-label="Move to stage">{t.stages.map((s, i) => <option key={s} value={i}>{i + 1}. {s}</option>)}</select><input className={input} placeholder="Message shown to the customer (optional)" value={note} onChange={(e) => setNote(e.target.value)} /><button disabled={busy} className={btnPrimary} onClick={async () => (await act({ action: "booking.stage", stage, note })) && setNote("")}>Update tracking</button></div><p className="mt-2 text-xs text-brand/60">The customer is notified and sees this on their tracking page within seconds.</p></Card>
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card title="Order">
          <ul className="divide-y divide-brand/10 text-sm">{t.items.length ? t.items.map((i, k) => <li key={k} className="flex justify-between gap-3 py-2"><span>{i.name} <span className="text-brand/50">×{i.qty} · {i.kind}</span>{i.note && <em className="block text-xs text-brand/60">{i.note}</em>}</span><b>{inr(i.price == null ? null : i.price * i.qty)}</b></li>) : <li className="py-2 text-brand/60">No items. Add a custom total below.</li>}</ul>
          <div className="mt-4 grid gap-3 sm:grid-cols-3"><Field label="Total (₹)" hint={b.discount ? `After ${b.discount_code} −${inr(b.discount)}` : "Blank = still to quote"}><input type="number" min="0" defaultValue={b.total ?? ""} onBlur={(e) => String(b.total ?? "") !== e.target.value && act({ action: "booking.update", total: e.target.value })} className={`${input} mt-1`} /></Field>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-brand/70">Paid</p><p className="mt-2 text-xl font-semibold">{inr(b.paid)}</p></div><div><p className="text-xs font-semibold uppercase tracking-wider text-brand/70">Balance</p><p className="mt-2 text-xl font-semibold">{balance == null ? "Quote" : inr(balance)}</p></div></div>
        </Card>
        <Card title="Payments">
          {payments.length ? <ul className="mb-4 divide-y divide-brand/10 text-sm">{payments.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span><b>{inr(p.amount)}</b> · {p.method || "razorpay"} {p.rp_payment_id && <span className="text-xs text-brand/50">{p.rp_payment_id}</span>}<br /><span className="text-xs text-brand/50">{fmtDate(p.created_at)}{p.note && ` · ${p.note}`}</span></span><Badge v={p.status} /></li>)}</ul> : <p className="mb-4 text-sm text-brand/60">No payments yet.</p>}
          <form className="grid gap-2 border-t border-brand/10 pt-4 sm:grid-cols-[120px_130px_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); (await act({ action: "booking.payment", ...pay })) && setPay({ amount: "", method: "cash", note: "" }); }}>
            <input required type="number" min="1" placeholder="₹ amount" className={input} value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /><select className={input} value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>{["cash", "upi", "bank transfer", "card"].map((m) => <option key={m}>{m}</option>)}</select><input className={input} placeholder="Note (optional)" value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} /><button className={btnLine} disabled={busy}>Record offline payment</button></form>
          <p className="mt-2 text-xs text-brand/60">Online Razorpay payments are recorded automatically.</p>
        </Card>
        <Card title="Event details & notes"><div className="grid gap-3 sm:grid-cols-2">
          <Field label="Event date"><input type="date" defaultValue={b.event_date || ""} onBlur={(e) => e.target.value !== (b.event_date || "") && act({ action: "booking.update", event_date: e.target.value })} className={`${input} mt-1`} /></Field>
          <Field label="Venue"><input defaultValue={b.venue || ""} onBlur={(e) => e.target.value !== (b.venue || "") && act({ action: "booking.update", venue: e.target.value })} className={`${input} mt-1`} /></Field>
          <div className="sm:col-span-2"><Field label="Notes"><textarea rows={3} defaultValue={b.notes || ""} onBlur={(e) => e.target.value !== (b.notes || "") && act({ action: "booking.update", notes: e.target.value })} className={`${input} mt-1`} /></Field></div></div></Card>
      </div>
      <div className="space-y-6">
        <Card title="Manage"><div className="space-y-3">
          <Field label="Status"><select className={`${input} mt-1`} value={b.status} onChange={(e) => act({ action: "booking.update", status: e.target.value })}>{BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Assigned vendor"><select className={`${input} mt-1`} value={b.vendor_id || ""} onChange={(e) => act({ action: "booking.update", vendor_id: e.target.value })}><option value="">Unassigned</option>{vendors.map((v) => <option key={v.id} value={v.id}>{v.name}{v.service_type && ` · ${v.service_type}`}</option>)}</select></Field>
          <Field label="Referred by partner"><select className={`${input} mt-1`} value={b.partner_id || ""} onChange={(e) => act({ action: "booking.update", partner_id: e.target.value })}><option value="">None</option>{partners.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
          <div className="flex gap-2 pt-1"><a className={btnLine} href={`https://wa.me/91${b.phone.replace(/\D/g, "").slice(-10)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a><a className={btnLine} href={`tel:${b.phone}`}>Call</a></div></div></Card>
        <Card title="History"><Timeline items={t.timeline} /></Card>
      </div>
    </div>
  </>);
}
