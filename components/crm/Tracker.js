"use client";
import { useEffect, useState } from "react";
import { fmtDate, Icon, inr } from "./kit";

// Amazon-style progress tracker. Polls so changes made in the CRM appear without a refresh.
export function Progress({ stages, stage, cancelled }) {
  return (
    <ol className="grid gap-0 sm:grid-flow-col sm:auto-cols-fr">{stages.map((s, i) => {
      const done = i <= stage && !cancelled, now = i === stage && !cancelled;
      return (<li key={s} className="relative flex items-center gap-3 pb-6 sm:flex-col sm:gap-2 sm:pb-0 sm:text-center">
        {i > 0 && <span className={`absolute left-[15px] top-[-24px] h-6 w-0.5 sm:left-[-50%] sm:top-[15px] sm:h-0.5 sm:w-full ${i <= stage && !cancelled ? "bg-brand" : "bg-brand/15"}`} />}
        <span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 ${done ? "border-brand bg-brand text-sky" : "border-brand/20 bg-white text-brand/30"} ${now ? "ring-4 ring-sky" : ""}`}>{done ? <Icon n="check" className="size-4" /> : i + 1}</span>
        <span className={`text-xs uppercase tracking-wider ${done ? "font-semibold" : "text-brand/50"}`}>{s}</span></li>);
    })}</ol>
  );
}

export function Timeline({ items }) {
  return (<ul className="space-y-4">{[...items].reverse().map((t, i) => (
    <li key={i} className="flex gap-3"><span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${i === 0 ? "bg-brand ring-4 ring-sky" : "bg-brand/30"}`} /><div><p className="text-sm font-semibold">{t.title}</p>{t.note && <p className="text-sm text-brand/70">{t.note}</p>}<p className="text-xs text-brand/50">{new Date(t.created_at.replace(" ", "T") + "Z").toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p></div></li>))}</ul>);
}

export function TrackView({ initial, query }) {
  const [t, setT] = useState(initial); const [live, setLive] = useState(true);
  useEffect(() => {
    const load = () => fetch(`/api/track?${query}`, { cache: "no-store" }).then((r) => r.json()).then((d) => { if (d.ref) { setT(d); setLive(true); } }).catch(() => setLive(false));
    const i = setInterval(load, 15000); return () => clearInterval(i);
  }, [query]);
  const cancelled = t.status === "cancelled";
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs uppercase tracking-widest text-brand/60">Booking reference</p><p className="font-display text-3xl font-semibold">{t.ref}</p></div>
        <span className="flex items-center gap-2 rounded-full bg-sky px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"><span className={`size-2 rounded-full bg-brand ${live ? "animate-pulse" : "opacity-30"}`} />Live</span></div>
      {cancelled ? <p className="rounded-xl bg-brand/10 p-4 font-semibold">This booking was cancelled.</p> : <Progress stages={t.stages} stage={t.stage} />}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-brand/10 p-5"><h3 className="mb-4 font-display text-sm uppercase tracking-widest">Updates</h3><Timeline items={t.timeline} /></div>
        <div className="rounded-2xl border border-brand/10 p-5 text-sm"><h3 className="mb-4 font-display text-sm uppercase tracking-widest">Order summary</h3>
          <p className="mb-3 text-brand/70">{t.event_type || "Event"} · {t.event_date ? fmtDate(t.event_date) : "date to be confirmed"}{t.venue && ` · ${t.venue}`}</p>
          <ul className="divide-y divide-brand/10">{t.items.length ? t.items.map((i, k) => <li key={k} className="flex justify-between gap-3 py-2"><span>{i.name} ×{i.qty}</span><b>{inr(i.price == null ? null : i.price * i.qty)}</b></li>) : <li className="py-2 text-brand/60">Custom quote in progress</li>}</ul>
          <div className="mt-3 space-y-1 border-t border-brand/10 pt-3">{t.discount > 0 && <p className="flex justify-between"><span>Discount ({t.discount_code})</span><b>−{inr(t.discount)}</b></p>}<p className="flex justify-between"><span>Total</span><b>{inr(t.total)}</b></p><p className="flex justify-between"><span>Paid</span><b>{inr(t.paid)}</b></p>{t.total != null && <p className="flex justify-between text-base"><span>Balance</span><b>{inr(Math.max(0, t.total - t.paid))}</b></p>}</div></div>
      </div>
    </div>
  );
}
