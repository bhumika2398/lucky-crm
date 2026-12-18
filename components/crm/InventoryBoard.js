"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ResourceManager from "./ResourceManager";
import { api, btnLine, btnPrimary, Card, Empty, Field, Icon, input, inr, Modal, Stat } from "./kit";
import { fmtDate } from "@/lib/format";

const TYPES = { issue: "Issue to event", return: "Return to store", damage: "Damaged / lost", purchase: "Add new stock", adjust: "Count corrected" };

const STAGES = ["Packed", "Dispatched", "At venue", "Coming back"];

export default function InventoryBoard({ items, moves, loads, bookings, admin, cfg, rows }) {
  const r = useRouter();
  const [tab, setTab] = useState("track"); const [q, setQ] = useState(""); const [low, setLow] = useState(false); const [move, setMove] = useState(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [track, setTrack] = useState(null);
  const out = loads.flatMap((l) => l.items);
  const load = async (body) => { try { await api("/api/crm", { action: "load.update", ...body }); r.refresh(); } catch (x) { alert(x.message); } };
  const item = items.find((i) => i.id === track);
  const isLow = (i) => i.available <= i.min_qty;
  const shown = items.filter((i) => (!low || isLow(i)) && (!q || `${i.name} ${i.sku} ${i.category}`.toLowerCase().includes(q.toLowerCase())));
  const open = (type, item_id = "", booking_id = "", qty = "") => { setErr(""); setMove({ type, item_id, booking_id, qty, note: "" }); };
  async function save(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await api("/api/crm", { action: "stock.move", ...move }); setMove(null); r.refresh(); } catch (x) { setErr(x.message); }
    setBusy(false);
  }
  const set = (k) => (e) => setMove({ ...move, [k]: e.target.value });
  const tabs = [["track", `Live tracking (${loads.length})`], ["stock", "Stock levels"], ["log", "Movement history"], ...(admin ? [["items", "Add / edit items"]] : [])];
  return (<>
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat accent="blue" label="Item types" value={items.length} icon="box" />
      <Stat accent="violet" label="Units out at events" value={items.reduce((s, i) => s + i.out_qty, 0)} icon="truck" hint={loads.some((l) => l.overdue) ? `${loads.filter((l) => l.overdue).length} overdue` : "Nothing overdue"} />
      <Stat accent="rose" label="Low stock" value={items.filter(isLow).length} icon="bell" />
      {admin ? <Stat accent="teal" label="Stock value" value={inr(items.reduce((s, i) => s + i.total_qty * (i.unit_cost || 0), 0))} icon="card" /> : <Stat accent="teal" label="Units in store" value={items.reduce((s, i) => s + i.available, 0)} icon="home" />}
    </div>
    <div className="mb-4 flex flex-wrap gap-2">
      {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={tab === k ? btnPrimary : btnLine}>{l}</button>)}
      <span className="ml-auto flex flex-wrap gap-2"><button onClick={() => open("issue")} className={btnPrimary}><Icon n="arrowu" className="size-4" />Issue</button><button onClick={() => open("return")} className={btnLine}><Icon n="arrowd" className="size-4" />Return</button>{admin && <button onClick={() => open("purchase")} className={btnLine}><Icon n="plus" className="size-4" />Add stock</button>}</span>
    </div>

    {tab === "stock" && <Card className="overflow-hidden !p-0">
      <div className="flex flex-wrap items-center gap-3 p-4"><input className={`${input} max-w-xs`} placeholder="Search items…" value={q} onChange={(e) => setQ(e.target.value)} /><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#470105]" checked={low} onChange={(e) => setLow(e.target.checked)} />Low stock only</label></div>
      {shown.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
        <thead className="text-[11px] uppercase tracking-widest text-brand/60"><tr>{["Item", "Category", "Owned", "Out", "Available", "Level", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{shown.map((i) => <tr key={i.id} className="border-t border-white/70 hover:bg-white/50">
          <td className="px-4 py-3"><b>{i.name}</b><span className="block text-xs text-brand/60">{[i.sku, i.location].filter(Boolean).join(" · ")}</span></td><td className="px-4 py-3">{i.category}</td><td className="px-4 py-3">{i.total_qty}</td><td className="px-4 py-3">{i.out_qty}</td>
          <td className="px-4 py-3 font-display text-lg font-semibold">{i.available} <span className="text-xs font-normal text-brand/60">{i.unit}</span></td>
          <td className="px-4 py-3"><div className="h-2 w-28 rounded-full bg-brand/10"><div className={`h-full rounded-full ${isLow(i) ? "bg-[#be3455]" : "bg-[#0f766e]"}`} style={{ width: `${i.total_qty ? Math.max(0, (i.available / i.total_qty) * 100) : 0}%` }} /></div>{isLow(i) && <span className="text-[11px] font-bold uppercase text-[#be3455]">Low stock</span>}</td>
          <td className="whitespace-nowrap px-4 py-3 text-right"><button onClick={() => setTrack(i.id)} className={btnPrimary}>Track</button> <button onClick={() => open("issue", i.id)} className={btnLine}>Issue</button> <button onClick={() => open("damage", i.id)} className={btnLine}>Damage</button></td>
        </tr>)}</tbody></table></div> : <div className="p-5"><Empty>No items match.</Empty></div>}
    </Card>}

    {tab === "track" && (loads.length ? <div className="grid gap-4 xl:grid-cols-2">{loads.map((l) => (
      <Card key={l.booking_id} title={`${l.ref} · ${l.customer}`} action={l.overdue ? <span className="rounded-full bg-[#be3455] px-3 py-1 text-[11px] font-bold uppercase text-white">Overdue</span> : <span className="rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase">{STAGES[l.stage]}</span>}>
        <p className="text-sm text-brand/70">{fmtDate(l.event_date)} · {l.venue || "Venue to be confirmed"}</p>
        <ol className="my-4 grid grid-cols-4">{STAGES.map((name, i) => { const e = [...l.events].reverse().find((x) => x.stage === i); return (
          <li key={name} className="relative text-center">{i > 0 && <span className={`absolute right-1/2 top-4 h-1 w-full ${i <= l.stage ? "bg-[#0f766e]" : "bg-brand/10"}`} />}
            <button onClick={() => i !== l.stage && load({ booking_id: l.booking_id, stage: i })} title={`Mark as ${name}`} className={`relative mx-auto grid size-9 place-items-center rounded-full text-xs font-bold shadow ${i <= l.stage ? "bg-[#0f766e] text-white" : "bg-white text-brand/50"} ${i === l.stage ? "ring-4 ring-[#0f766e]/25" : ""}`}>{i < l.stage ? "✓" : i + 1}</button>
            <span className="mt-1.5 block text-[11px] font-semibold uppercase tracking-wider">{name}</span>
            {e && i <= l.stage && <span className="block text-[10px] text-brand/50">{e.by_name}</span>}</li>); })}</ol>
        <ul className="divide-y divide-white/70 border-t border-brand/10 text-sm">{l.items.map((o) => <li key={o.item_id} className="flex items-center gap-2 py-2"><button onClick={() => setTrack(o.item_id)} className="min-w-0 flex-1 truncate text-left font-semibold underline-offset-2 hover:underline">{o.qty} {o.unit} · {o.item}</button><button onClick={() => open("return", o.item_id, l.booking_id, o.qty)} className={btnLine}>Return</button><button onClick={() => open("damage", o.item_id, l.booking_id)} className={btnLine}>Damaged</button></li>)}</ul>
        <label className="mt-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand/60">Due back<input type="date" className={`${input} !w-auto !py-1.5`} value={l.due_back} onChange={(e) => e.target.value && load({ booking_id: l.booking_id, due_back: e.target.value })} /></label>
      </Card>))}</div> : <Card><Empty>Everything is in the store. Use “Issue” to send items to an event.</Empty></Card>)}

    {tab === "log" && <Card>{moves.length ? <ul className="divide-y divide-white/70">{moves.map((m) => <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm"><span className="w-36 font-semibold">{TYPES[m.type] || m.type}</span><span className="min-w-0 flex-1">{m.qty} {m.unit} · {m.item}{m.ref && ` · ${m.ref}`}{m.note && <span className="text-brand/60"> — {m.note}</span>}</span><span className="text-xs text-brand/60">{m.by_name || "System"} · {fmtDate(m.created_at)}</span></li>)}</ul> : <Empty>No movements yet.</Empty>}</Card>}

    {tab === "items" && <ResourceManager cfg={cfg} initial={rows} refs={{}} />}

    {item && <Modal title={`Tracking · ${item.name}`} onClose={() => setTrack(null)} wide>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-brand/60">Where it is now</p>
      <ul className="mb-5 space-y-1.5 text-sm">
        <li className="flex justify-between gap-3 rounded-xl bg-sky/30 px-3 py-2"><span>In store{item.location && ` · ${item.location}`}</span><b>{item.available} {item.unit}</b></li>
        {loads.flatMap((l) => l.items.filter((o) => o.item_id === item.id).map((o) => <li key={l.booking_id} className="flex justify-between gap-3 rounded-xl bg-white/70 px-3 py-2"><span>{STAGES[l.stage]} · {l.venue || l.customer} · {l.ref}{l.overdue && <b className="text-[#be3455]"> · overdue</b>}</span><b>{o.qty} {item.unit}</b></li>))}
      </ul>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-brand/60">Full history</p>
      <ul className="divide-y divide-brand/10 text-sm">{moves.filter((m) => m.item_id === item.id).map((m) => <li key={m.id} className="flex flex-wrap items-center gap-2 py-2"><b className="w-36">{TYPES[m.type] || m.type}</b><span className="min-w-0 flex-1">{m.qty} {m.unit}{m.ref && ` · ${m.ref}`}{m.note && ` · ${m.note}`}</span><span className="text-xs text-brand/60">{m.by_name || "System"} · {fmtDate(m.created_at)}</span></li>)}{!moves.some((m) => m.item_id === item.id) && <li className="py-3 text-brand/60">No movements yet.</li>}</ul>
    </Modal>}
    {move && <Modal title={TYPES[move.type]} onClose={() => setMove(null)}><form onSubmit={save} className="space-y-3">
      <Field label="Item"><select required className={`${input} mt-1`} value={move.item_id} onChange={set("item_id")}><option value="">Select…</option>{items.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.available} available)</option>)}</select></Field>
      {move.type !== "purchase" && <Field label={move.type === "damage" ? "Booking (leave blank if damaged in store)" : "Booking"}><select required={move.type !== "damage"} className={`${input} mt-1`} value={move.booking_id} onChange={set("booking_id")}><option value="">{move.type === "damage" ? "In store" : "Select…"}</option>{bookings.map((b) => <option key={b.id} value={b.id}>{b.ref} · {b.name} · {b.event_date || "date TBC"}</option>)}</select></Field>}
      <Field label="Quantity"><input required type="number" min="1" className={`${input} mt-1`} value={move.qty} onChange={set("qty")} /></Field>
      <Field label="Note"><input className={`${input} mt-1`} value={move.note} onChange={set("note")} /></Field>
      {err && <p role="alert" className="rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
      <div className="flex justify-end gap-2"><button type="button" onClick={() => setMove(null)} className={btnLine}>Cancel</button><button className={btnPrimary} disabled={busy}>{busy ? "Saving…" : "Save"}</button></div>
    </form></Modal>}
  </>);
}
