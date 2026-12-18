"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Avatar, btnLine, Card, Empty, Icon } from "./kit";
import { STAGES } from "@/lib/stages";
import { fmtDate } from "@/lib/format";

const COLORS = ["#405e76", "#470105", "#c97a00", "#6d4aa8", "#be3455", "#0f766e", "#14867a"];

export default function TrackingBoard({ rows }) {
  const r = useRouter(); const [busy, setBusy] = useState(0); const [err, setErr] = useState(""); const [view, setView] = useState("board");
  async function move(b, stage) { setBusy(b.id); setErr(""); try { await api("/api/crm", { action: "booking.stage", id: b.id, stage, note: "" }); r.refresh(); } catch (e) { setErr(e.message); } setBusy(0); }
  if (!rows.length) return <Card><Empty>No active orders to track yet.</Empty></Card>;
  const card = (b) => (
    <div key={b.id} className="glass-strong rounded-2xl p-3 text-sm shadow">
      <div className="flex items-start gap-2.5"><Avatar name={b.name} className="size-8" /><div className="min-w-0 flex-1"><Link href={`/admin/bookings/${b.id}`} className="block truncate font-semibold hover:underline">{b.name}</Link><p className="text-[11px] text-brand/60">{b.ref} · {b.event_type || "Event"}</p></div></div>
      <p className="mt-2 text-xs text-brand/70">{b.event_date ? fmtDate(b.event_date) : "date TBC"} · {b.venue || "venue TBC"}</p>
      {b.vendor && <p className="mt-0.5 text-xs"><Icon n="truck" className="mr-1 inline size-3" />{b.vendor}</p>}
      <div className="mt-3 flex gap-1.5">
        <button disabled={busy === b.id || b.stage === 0} onClick={() => move(b, b.stage - 1)} className={`${btnLine} !px-2.5 !py-1.5`} aria-label="Previous stage"><Icon n="arrowr" className="size-3.5 rotate-180" /></button>
        <button disabled={busy === b.id || b.stage >= STAGES.length - 1} onClick={() => move(b, b.stage + 1)} className="flex-1 rounded-lg bg-gradient-to-r from-[#470105] to-[#9b2335] px-3 py-1.5 font-display text-[11px] font-semibold uppercase tracking-wider text-sky disabled:opacity-40">{b.stage >= STAGES.length - 1 ? "Completed" : `→ ${STAGES[b.stage + 1]}`}</button>
      </div></div>);
  return (<>
    {err && <p role="alert" className="mb-3 rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
    <div className="mb-4 flex gap-2">{[["board", "Board"], ["list", "List"]].map(([k, l]) => <button key={k} onClick={() => setView(k)} className={`rounded-full border px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider ${view === k ? "border-brand bg-brand text-sky" : "border-white/80 bg-white/60"}`}>{l}</button>)}</div>
    {view === "board" ? <div className="flex gap-4 overflow-x-auto pb-4">{STAGES.map((s, i) => { const col = rows.filter((b) => b.stage === i); return (
      <section key={s} className="glass w-72 shrink-0 rounded-3xl p-3"><h3 className="mb-3 flex items-center gap-2 px-1 font-display !text-sm uppercase tracking-widest"><i className="size-2.5 rounded-full" style={{ background: COLORS[i] }} />{s}<span className="ml-auto rounded-full bg-white/80 px-2 py-0.5 text-xs">{col.length}</span></h3>
        <div className="space-y-2.5">{col.map(card)}{!col.length && <p className="rounded-xl border border-dashed border-brand/20 p-4 text-center text-xs text-brand/50">Nothing here</p>}</div></section>); })}</div>
    : <Card><ul className="divide-y divide-white/60">{rows.map((b) => <li key={b.id} className="grid items-center gap-3 py-3 md:grid-cols-[1fr_2fr_auto]"><div><Link href={`/admin/bookings/${b.id}`} className="font-semibold hover:underline">{b.name}</Link><p className="text-xs text-brand/60">{b.ref} · {b.event_date ? fmtDate(b.event_date) : "date TBC"}</p></div>
      <div><div className="h-2.5 rounded-full bg-brand/10"><div className="h-full rounded-full bg-gradient-to-r from-[#405e76] to-[#0f766e] transition-all" style={{ width: `${((b.stage + 1) / STAGES.length) * 100}%` }} /></div><p className="mt-1 text-[11px] uppercase tracking-wider text-brand/60">{STAGES[b.stage]}</p></div>
      <select value={b.stage} onChange={(e) => move(b, Number(e.target.value))} className="rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-sm">{STAGES.map((s, i) => <option key={s} value={i}>{s}</option>)}</select></li>)}</ul></Card>}
  </>);
}
