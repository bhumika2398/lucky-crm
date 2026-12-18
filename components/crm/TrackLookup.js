"use client";
import { useState } from "react";
import { btn, input } from "./kit";
import { TrackView } from "./Tracker";

export default function TrackLookup() {
  const [d, setD] = useState(null); const [q, setQ] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault(); setBusy(true); setErr(""); const f = new FormData(e.target); const qs = new URLSearchParams({ ref: f.get("ref"), phone: f.get("phone") }).toString();
    const r = await fetch(`/api/track?${qs}`, { cache: "no-store" }); const j = await r.json();
    setBusy(false); if (r.ok) { setD(j); setQ(qs); } else setErr(j.error);
  }
  return (<div><form onSubmit={go} className="mb-8 grid gap-3 rounded-2xl p-5 shadow-[0_4px_20px_rgb(71_1_5/0.08)] sm:grid-cols-[1fr_1fr_auto]"><input name="ref" required placeholder="Booking reference e.g. BK-AB12CD34" className={input} /><input name="phone" required type="tel" placeholder="Phone number" className={input} /><button disabled={busy} className={`${btn} border-brand bg-brand text-sky`}>{busy ? "Checking…" : "Track"}</button></form>
    {err && <p role="alert" className="mb-6 rounded-xl bg-brand/10 p-4 text-sm">{err}</p>}{d && <TrackView key={d.ref} initial={d} query={q} />}</div>);
}
