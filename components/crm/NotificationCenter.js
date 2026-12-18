"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, btnLine, btnPrimary, Card, Empty, Field, Icon, input, Modal } from "./kit";
import { fmtDate } from "@/lib/format";

const KIND = { inquiry: ["inbox", "from-[#be3455] to-[#e8789a]"], booking: ["cal", "from-[#405e76] to-[#7fa9c4]"], payment: ["card", "from-[#0f766e] to-[#4fc3b0]"], reminder: ["clock", "from-[#6d4aa8] to-[#a98be0]"], tracking: ["pin", "from-[#c97a00] to-[#f2b84b]"], job: ["truck", "from-[#405e76] to-[#7fa9c4]"], announcement: ["bell", "from-[#470105] to-[#9b2335]"], info: ["spark", "from-[#470105] to-[#9b2335]"] };
const when = (s) => new Date(String(s).replace(" ", "T") + "Z").toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function NotificationCenter({ notifs, reminders = [], staff = false, openNew = false, bookings = [] }) {
  const r = useRouter(); const [tab, setTab] = useState("inbox"); const [f, setF] = useState("all"); const [modal, setModal] = useState(openNew ? "reminder" : null); const [err, setErr] = useState("");
  const act = async (body) => { setErr(""); try { await api("/api/crm", body); r.refresh(); return true; } catch (e) { setErr(e.message); } };
  const shown = notifs.filter((n) => (f === "all" ? true : f === "unread" ? !n.read : n.kind === f));
  const unread = notifs.filter((n) => !n.read).length;
  return (<>
    {staff && <div className="mb-4 flex flex-wrap gap-2">{[["inbox", `Inbox (${unread} new)`], ["reminders", `Scheduled reminders (${reminders.filter((x) => x.status === "pending").length})`]].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-full border px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider ${tab === k ? "border-brand bg-brand text-sky shadow-lg" : "border-white/80 bg-white/60 backdrop-blur"}`}>{l}</button>)}
      <div className="ml-auto flex gap-2"><button onClick={() => setModal("announce")} className={btnLine}><Icon n="bell" className="size-4" />Send announcement</button><button onClick={() => setModal("reminder")} className={btnPrimary}><Icon n="plus" className="size-4" />New reminder</button></div></div>}
    {err && <p role="alert" className="mb-3 rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
    {tab === "inbox" && <Card>
      <div className="mb-4 flex flex-wrap items-center gap-2">{[["all", "All"], ["unread", "Unread"], ["reminder", "Reminders"], ["inquiry", "Inquiries"], ["booking", "Bookings"], ["payment", "Payments"], ["tracking", "Tracking"]].map(([k, l]) => <button key={k} onClick={() => setF(k)} className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${f === k ? "bg-brand text-sky" : "bg-white/70 hover:bg-white"}`}>{l}</button>)}
        <span className="ml-auto flex gap-2"><button className={btnLine} onClick={() => act({ action: "notif.readAll" })}>Mark all read</button><button className={btnLine} onClick={() => confirm("Delete all read notifications?") && act({ action: "notif.clearRead" })}>Clear read</button></span></div>
      {shown.length ? <ul className="space-y-2">{shown.map((n) => { const [ic, g] = KIND[n.kind] || KIND.info; return (
        <li key={n.id} className={`glass flex items-start gap-3 rounded-2xl p-3.5 ${n.read ? "opacity-65" : "ring-2 ring-sky"}`}>
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow ${g}`}><Icon n={ic} className="size-5" /></span>
          <div className="min-w-0 flex-1"><p className="font-semibold leading-tight">{n.title}</p>{n.body && <p className="text-sm text-brand/70">{n.body}</p>}<p className="mt-0.5 text-[11px] uppercase tracking-wider text-brand/50">{n.kind} · {when(n.created_at)}</p></div>
          <div className="flex shrink-0 gap-1">{n.link && <a href={n.link} onClick={() => !n.read && act({ action: "notif.read", id: n.id })} className="rounded-full p-2 hover:bg-white" title="Open"><Icon n="arrowr" className="size-4" /></a>}{!n.read && <button onClick={() => act({ action: "notif.read", id: n.id })} className="rounded-full p-2 hover:bg-white" title="Mark read"><Icon n="check" className="size-4" /></button>}<button onClick={() => act({ action: "notif.delete", id: n.id })} className="rounded-full p-2 hover:bg-brand hover:text-white" title="Delete"><Icon n="trash" className="size-4" /></button></div></li>); })}</ul> : <Empty>Nothing here. New alerts appear automatically.</Empty>}
    </Card>}
    {tab === "reminders" && <Card title="Scheduled reminders" action={<span className="text-xs text-brand/60">Delivered automatically at the set time</span>}>
      {reminders.length ? <ul className="divide-y divide-white/60">{reminders.map((m) => (
        <li key={m.id} className="flex flex-wrap items-center gap-3 py-3"><span className={`grid size-10 place-items-center rounded-xl text-white ${m.status === "sent" ? "bg-brand/30" : "bg-gradient-to-br from-[#6d4aa8] to-[#a98be0]"}`}><Icon n={m.status === "sent" ? "check" : "clock"} className="size-5" /></span>
          <div className="min-w-0 flex-1"><p className="font-semibold">{m.title}</p><p className="text-sm text-brand/70">{m.body}</p><p className="text-xs text-brand/60">{m.status === "sent" ? "Delivered" : "Due"} {m.due_at.replace("T", " ")} · to {m.audience}{m.repeat !== "none" && ` · repeats ${m.repeat}`}</p></div>
          <div className="flex gap-1.5">{m.status === "pending" && <button className={btnLine} onClick={() => act({ action: "reminder.sendNow", id: m.id })}>Send now</button>}<button className={btnLine} onClick={() => act({ action: "reminder.delete", id: m.id })} aria-label="Delete"><Icon n="trash" className="size-4" /></button></div></li>))}</ul> : <Empty>No reminders yet. Click “New reminder”.</Empty>}
    </Card>}
    {modal === "reminder" && <ReminderModal bookings={bookings} onClose={() => setModal(null)} onSave={async (b) => (await act({ action: "reminder.create", ...b })) && (setModal(null), setTab("reminders"))} />}
    {modal === "announce" && <Modal title="Send announcement" onClose={() => setModal(null)}><form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); if (await act({ action: "notif.create", ...d })) setModal(null); }}>
      <Field label="Send to"><select name="to" className={`${input} mt-1`}><option value="customer">All customers</option><option value="staff">All staff</option><option value="vendor">All vendors</option><option value="partner">All tie-up partners</option><option value="all">Everyone</option></select></Field><Field label="Title"><input name="title" required className={`${input} mt-1`} /></Field><Field label="Message"><textarea name="body" rows={3} className={`${input} mt-1`} /></Field>
      <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnLine}>Cancel</button><button className={btnPrimary}>Send now</button></div></form></Modal>}
  </>);
}

function ReminderModal({ bookings, onClose, onSave }) {
  const soon = new Date(Date.now() + 36e5); const pad = (n) => String(n).padStart(2, "0");
  const [v, setV] = useState({ title: "", body: "", audience: "admin", repeat: "none", booking_id: "", due_at: `${soon.getFullYear()}-${pad(soon.getMonth() + 1)}-${pad(soon.getDate())}T${pad(soon.getHours())}:00` });
  const s = (k) => (e) => setV({ ...v, [k]: e.target.value });
  return (
    <Modal title="New reminder" onClose={onClose}><form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
      <div className="sm:col-span-2"><Field label="Title"><input required className={`${input} mt-1`} value={v.title} onChange={s("title")} placeholder="e.g. Call vendor about Saturday setup" /></Field></div>
      <div className="sm:col-span-2"><Field label="Details"><textarea rows={2} className={`${input} mt-1`} value={v.body} onChange={s("body")} /></Field></div>
      <Field label="Remind at"><input required type="datetime-local" className={`${input} mt-1`} value={v.due_at} onChange={s("due_at")} /></Field>
      <Field label="Repeat"><select className={`${input} mt-1`} value={v.repeat} onChange={s("repeat")}><option value="none">Does not repeat</option><option value="daily">Every day</option><option value="weekly">Every week</option></select></Field>
      <Field label="Notify"><select className={`${input} mt-1`} value={v.audience} onChange={s("audience")}><option value="admin">Admin team (me)</option><option value="staff">All staff</option><option value="vendor">All vendors</option><option value="partner">All partners</option><option value="customer">All customers</option><option value="all">Everyone</option></select></Field>
      <Field label="Related booking (optional)"><select className={`${input} mt-1`} value={v.booking_id} onChange={s("booking_id")}><option value="">None</option>{bookings.map((b) => <option key={b.id} value={b.id}>{b.ref} · {b.name}</option>)}</select></Field>
      <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className={btnLine}>Cancel</button><button className={btnPrimary}>Schedule reminder</button></div></form></Modal>
  );
}
