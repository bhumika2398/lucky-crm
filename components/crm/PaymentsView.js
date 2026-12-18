"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, Avatar, Badge, btnLine, btnPrimary, Card, Empty, Field, Icon, input, inr, Modal, Stat } from "./kit";
import { fmtDate } from "@/lib/format";

const statusOf = (o) => (o.total == null ? "quote" : o.paid >= o.total && o.total > 0 ? "paid" : o.paid > 0 ? "partial" : "pending");

function Connection() {
  const [s, setS] = useState(null);
  const check = useCallback(() => { setS(null); fetch("/api/admin/razorpay", { cache: "no-store" }).then((r) => r.json()).then(setS).catch(() => setS({ ok: false, reason: "Could not reach the server." })); }, []);
  useEffect(() => { check(); }, [check]);
  return (
    <div className="glass flex flex-wrap items-center gap-4 rounded-3xl p-5">
      <span className={`grid size-11 place-items-center rounded-full text-white ${s == null ? "bg-brand/30" : s.ok ? "bg-[#0f766e]" : "bg-[#be3455]"}`}><Icon n={s?.ok ? "check" : s == null ? "refresh" : "x"} /></span>
      <div className="min-w-0 flex-1"><p className="font-display text-lg font-semibold">{s == null ? "Checking Razorpay…" : s.ok ? "Razorpay connected" : "Razorpay not connected"}</p>
        <p className="text-sm text-brand/70">{s == null ? "Verifying credentials…" : s.ok ? <>Credentials are valid and working. <code className="text-xs">({s.key} · {s.mode} mode)</code></> : s.reason}</p></div>
      <button onClick={check} className={btnLine}><Icon n="refresh" className="size-4" />Re-check</button>
    </div>
  );
}

function RecordModal({ orders, onClose, onDone }) {
  const open = orders.filter((o) => o.total != null && o.paid < o.total);
  const [v, setV] = useState({ id: open[0]?.id || "", amount: "", method: "cash", note: "" }); const [err, setErr] = useState("");
  const sel = open.find((o) => String(o.id) === String(v.id));
  async function go(e) { e.preventDefault(); try { await api("/api/crm", { action: "booking.payment", ...v }); onDone(); } catch (x) { setErr(x.message); } }
  return (
    <Modal title="Record a payment" onClose={onClose}>
      {open.length ? <form onSubmit={go} className="space-y-3">
        <Field label="Order"><select className={`${input} mt-1`} value={v.id} onChange={(e) => setV({ ...v, id: e.target.value })}>{open.map((o) => <option key={o.id} value={o.id}>{o.ref} · {o.name} · due {inr(o.total - o.paid)}</option>)}</select></Field>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Amount (₹)"><input required type="number" min="1" max={sel ? sel.total - sel.paid : undefined} className={`${input} mt-1`} value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value })} /></Field><Field label="Method"><select className={`${input} mt-1`} value={v.method} onChange={(e) => setV({ ...v, method: e.target.value })}>{["cash", "upi", "bank transfer", "card", "cheque"].map((m) => <option key={m}>{m}</option>)}</select></Field></div>
        <Field label="Note"><input className={`${input} mt-1`} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /></Field>
        {err && <p className="rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className={btnLine}>Cancel</button><button className={btnPrimary}>Record payment</button></div>
      </form> : <Empty>Every priced order is fully paid.</Empty>}
    </Modal>
  );
}

export default function PaymentsView({ orders, stats }) {
  const r = useRouter(); const [q, setQ] = useState(""); const [f, setF] = useState("all"); const [pick, setPick] = useState({}); const [rec, setRec] = useState(false); const [err, setErr] = useState("");
  const shown = useMemo(() => orders.filter((o) => (f === "all" || statusOf(o) === f) && (!q || `${o.ref} ${o.name} ${o.email} ${o.rp || ""}`.toLowerCase().includes(q.toLowerCase()))), [orders, q, f]);
  const pending = orders.filter((o) => o.total != null).reduce((s, o) => s + Math.max(0, o.total - o.paid), 0);
  async function save(o) { setErr(""); try { await api("/api/crm", { action: "payment.markPaid", id: o.id }); setPick((p) => ({ ...p, [o.id]: undefined })); r.refresh(); } catch (e) { setErr(e.message); } }
  return (
    <div className="space-y-6">
      <Connection />
      <div className="grid gap-4 sm:grid-cols-3"><Stat accent="teal" icon="card" value={inr(stats.online)} label="Collected via Razorpay" hint={`${stats.onlineCount} online payments`} /><Stat accent="blue" icon="check" value={stats.count} label="Successful payments" hint={`${inr(stats.total)} in total`} /><Stat accent="amber" icon="tag" value={inr(pending)} label="Awaiting payment" /></div>
      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative min-w-60 flex-1"><Icon n="search" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-brand/40" /><input className={`${input} !rounded-full pl-10`} placeholder="Search order number, Razorpay payment/order ID, customer…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className={`${input} !w-auto !rounded-full`} value={f} onChange={(e) => setF(e.target.value)}><option value="all">All statuses</option><option value="paid">Paid</option><option value="partial">Partially paid</option><option value="pending">Pending</option><option value="quote">Awaiting quote</option></select>
          <button onClick={() => setRec(true)} className={btnPrimary}><Icon n="plus" className="size-4" />Record payment</button>
        </div>
        {err && <p className="mb-3 rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
        {shown.length ? <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-widest text-brand/60"><tr>{["Order", "Customer", "Amount", "Paid", "Razorpay payment ID", "Status", "Date", "Update"].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody>{shown.map((o) => { const st = statusOf(o), sel = pick[o.id] ?? (st === "paid" ? "paid" : "pending"); return (
            <tr key={o.id} className="border-t border-white/70 hover:bg-white/50">
              <td className="px-3 py-3 font-semibold"><a href={`/admin/bookings/${o.id}`} className="underline">{o.ref}</a></td>
              <td className="px-3 py-3"><span className="flex items-center gap-2.5"><Avatar name={o.name} className="size-8" /><span><b className="block leading-tight">{o.name}</b><span className="text-xs text-brand/60">{o.email || o.phone}</span></span></span></td>
              <td className="px-3 py-3 font-semibold">{inr(o.total)}</td><td className="px-3 py-3">{inr(o.paid)}</td>
              <td className="px-3 py-3 font-mono text-xs">{o.rp || (o.method ? <span className="font-sans text-brand/60">{o.method}</span> : "–")}</td>
              <td className="px-3 py-3"><Badge v={st === "paid" ? "paid" : st === "partial" ? "responded" : "pending"}>{st === "quote" ? "quote" : st}</Badge></td>
              <td className="px-3 py-3 text-xs">{fmtDate(o.created_at)}</td>
              <td className="whitespace-nowrap px-3 py-3"><select disabled={st === "paid" || st === "quote"} value={sel} onChange={(e) => setPick({ ...pick, [o.id]: e.target.value })} className={`${input} !w-auto !rounded-full !py-1.5`}><option value="pending">pending</option><option value="paid">paid</option></select> <button disabled={sel !== "paid" || st === "paid"} onClick={() => save(o)} className={`${btnPrimary} !rounded-full !py-1.5`}>Save</button></td>
            </tr>); })}</tbody></table></div> : <Empty>No orders match.</Empty>}
      </Card>
      {rec && <RecordModal orders={orders} onClose={() => setRec(false)} onDone={() => { setRec(false); r.refresh(); }} />}
    </div>
  );
}
