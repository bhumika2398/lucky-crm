"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ResourceManager from "./ResourceManager";
import { api, Badge, btnLine, btnPrimary, Card, Empty, Field, Icon, input, inr, Modal, Stat } from "./kit";
import { fmtDate } from "@/lib/format";

const pad = (n) => String(n).padStart(2, "0");
const DOT = { confirmed: "bg-brand text-sky", tentative: "bg-[#f2b84b] text-brand", completed: "bg-[#0f766e] text-white", cancelled: "bg-brand/10 text-brand/50 line-through" };

export default function ArtistPlanner({ today, days, artists, bookings, admin, cfg }) {
  const r = useRouter();
  const [tab, setTab] = useState("cal"); const [month, setMonth] = useState(today.slice(0, 7)); const [sel, setSel] = useState(today); const [who, setWho] = useState("");
  const [form, setForm] = useState(null); const [err, setErr] = useState("");
  const [y, m] = month.split("-").map(Number);
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, count = new Date(y, m, 0).getDate();
  const shift = (n) => { const d = new Date(y, m - 1 + n, 1); setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); };
  const view = days.filter((d) => !who || String(d.artist_id) === who);
  const on = (date) => view.filter((d) => d.date === date);
  const inMonth = view.filter((d) => d.date.startsWith(month) && d.status !== "cancelled");
  const busy = new Set(days.filter((d) => d.date === form?.date && d.status !== "cancelled").map((d) => d.artist_id));
  const act = async (body) => { setErr(""); try { await api("/api/crm", body); r.refresh(); return true; } catch (e) { setErr(e.message); } };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const openBook = () => { setErr(""); setForm({ artist_id: who, date: sel, booking_id: "", fee: "", status: "confirmed", time_slot: "", venue: "", note: "" }); };
  return (<>
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat accent="violet" label="Active artists" value={artists.filter((a) => a.status === "active").length} icon="star" />
      <Stat accent="blue" label="Booked today" value={days.filter((d) => d.date === today && d.status !== "cancelled").length} icon="pin" />
      <Stat accent="teal" label="Bookings this month" value={inMonth.length} icon="cal" />
      {admin ? <Stat accent="amber" label="Unpaid fees this month" value={inr(inMonth.filter((d) => !d.paid).reduce((s, d) => s + (d.fee || 0), 0))} icon="card" /> : <Stat accent="amber" label="Tentative this month" value={inMonth.filter((d) => d.status === "tentative").length} icon="clock" />}
    </div>
    {admin && <div className="mb-4 flex gap-2"><button onClick={() => setTab("cal")} className={tab === "cal" ? btnPrimary : btnLine}>Day-wise calendar</button><button onClick={() => setTab("list")} className={tab === "list" ? btnPrimary : btnLine}>Add / edit artists</button></div>}
    {tab === "list" ? <ResourceManager cfg={cfg} initial={artists} refs={{}} /> : <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2"><button onClick={() => shift(-1)} className={btnLine} aria-label="Previous month">‹</button><h2 className="min-w-44 text-center text-2xl">{new Date(y, m - 1, 1).toLocaleString("en-IN", { month: "long", year: "numeric" })}</h2><button onClick={() => shift(1)} className={btnLine} aria-label="Next month">›</button>
          <select className={`${input} ml-auto !w-auto`} value={who} onChange={(e) => setWho(e.target.value)}><option value="">All artists</option>{artists.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-widest text-brand/60">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="mt-1 grid grid-cols-7 gap-1">{Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}{Array.from({ length: count }, (_, i) => { const date = `${month}-${pad(i + 1)}`, list = on(date); return (
          <button key={date} onClick={() => setSel(date)} aria-pressed={sel === date} className={`min-h-20 min-w-0 rounded-xl border p-1.5 text-left align-top transition hover:bg-white ${sel === date ? "border-brand bg-white shadow-lg" : "border-white/70 bg-white/40"}`}>
            <span className={`inline-grid size-6 place-items-center rounded-full text-xs font-bold ${date === today ? "bg-brand text-sky" : ""}`}>{i + 1}</span>
            {list.slice(0, 2).map((d) => <span key={d.id} className={`mt-1 block truncate rounded-md px-1 text-[10px] ${DOT[d.status]}`}>{d.artist}</span>)}
            {list.length > 2 && <span className="text-[10px] text-brand/60">+{list.length - 2} more</span>}
          </button>); })}</div>
      </Card>
      <Card title={fmtDate(sel)} action={admin && <button onClick={openBook} className={btnPrimary}><Icon n="plus" className="size-4" />Book artist</button>}>
        {err && !form && <p role="alert" className="mb-3 rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
        {on(sel).length ? <ul className="space-y-3">{on(sel).map((d) => <li key={d.id} className="rounded-2xl border border-white/80 bg-white/60 p-3.5 text-sm">
          <div className="flex items-start justify-between gap-2"><p><b className="block">{d.artist}</b><span className="text-xs text-brand/60">{d.art_type} · {d.phone}</span></p><Badge v={d.status}>{d.status}</Badge></div>
          <p className="mt-2">{d.ref ? `${d.ref} · ${d.customer} (${d.event_type || "Event"})` : "Not linked to a booking"}</p>
          <p className="text-xs text-brand/60">{[d.time_slot, d.venue, d.note].filter(Boolean).join(" · ")}</p>
          {admin && <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-brand/10 pt-2.5"><b>{inr(d.fee)}</b>
            <select className={`${input} !w-auto !py-1.5`} value={d.status} onChange={(e) => act({ action: "artist.day", id: d.id, status: e.target.value })}>{Object.keys(DOT).map((s) => <option key={s}>{s}</option>)}</select>
            <button onClick={() => act({ action: "artist.day", id: d.id, paid: !d.paid })} className={d.paid ? btnPrimary : btnLine}>{d.paid ? "Paid ✓" : "Mark paid"}</button>
            <button onClick={() => confirm(`Remove ${d.artist} from this date?`) && act({ action: "artist.unbook", id: d.id })} className={btnLine} aria-label="Remove"><Icon n="trash" className="size-4" /></button></div>}
        </li>)}</ul> : <Empty>No artists booked on this day.</Empty>}
      </Card>
    </div>}
    {form && <Modal title={`Book artist · ${fmtDate(form.date)}`} onClose={() => setForm(null)} wide><form className="grid gap-3 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); if (await act({ action: "artist.book", ...form })) { setSel(form.date); setMonth(form.date.slice(0, 7)); setForm(null); } }}>
      <Field label="Date"><input type="date" required className={`${input} mt-1`} value={form.date} onChange={set("date")} /></Field>
      <Field label="Artist"><select required className={`${input} mt-1`} value={form.artist_id} onChange={set("artist_id")}><option value="">Select…</option>{artists.filter((a) => a.status === "active").map((a) => <option key={a.id} value={a.id} disabled={busy.has(a.id)}>{a.name} · {a.art_type}{busy.has(a.id) ? " (already booked)" : ""}</option>)}</select></Field>
      <div className="sm:col-span-2"><Field label="For booking"><select className={`${input} mt-1`} value={form.booking_id} onChange={set("booking_id")}><option value="">Not linked to a booking</option>{bookings.map((b) => <option key={b.id} value={b.id}>{b.ref} · {b.name} · {b.event_date || "date TBC"}</option>)}</select></Field></div>
      <Field label="Time slot"><input className={`${input} mt-1`} placeholder="6 PM – 10 PM" value={form.time_slot} onChange={set("time_slot")} /></Field>
      <Field label="Fee (₹)" hint="Blank = the artist's day rate"><input type="number" min="0" className={`${input} mt-1`} value={form.fee} onChange={set("fee")} /></Field>
      <Field label="Venue" hint="Blank = the booking's venue"><input className={`${input} mt-1`} value={form.venue} onChange={set("venue")} /></Field>
      <Field label="Status"><select className={`${input} mt-1`} value={form.status} onChange={set("status")}><option>confirmed</option><option>tentative</option></select></Field>
      <div className="sm:col-span-2"><Field label="Note"><input className={`${input} mt-1`} value={form.note} onChange={set("note")} /></Field></div>
      {err && <p role="alert" className="rounded-lg bg-brand/10 p-3 text-sm sm:col-span-2">{err}</p>}
      <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setForm(null)} className={btnLine}>Cancel</button><button className={btnPrimary}>Book</button></div>
    </form></Modal>}
  </>);
}
