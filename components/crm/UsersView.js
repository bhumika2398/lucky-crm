"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Avatar, btnLine, btnPrimary, Card, Empty, Field, Icon, input, Modal } from "./kit";
import { fmtDate } from "@/lib/format";

const ROLES = [["customer", "Customer (User)"], ["admin", "Administrator (Admin)"], ["staff", "Staff"], ["vendor", "Vendor"], ["partner", "Tie-up partner"]];
const RB = { admin: "shield", staff: "users", customer: "user", vendor: "truck", partner: "link" };

export default function UsersView({ users, me, openNew, initialRole }) {
  const r = useRouter(); const [tab, setTab] = useState(initialRole || "all"); const [q, setQ] = useState(""); const [draft, setDraft] = useState({}); const [add, setAdd] = useState(openNew); const [reset, setReset] = useState(null); const [err, setErr] = useState(""); const [form, setForm] = useState({ role: initialRole || "customer" });
  const count = (t) => users.filter((u) => t === "all" || u.role === t).length;
  const shown = users.filter((u) => (tab === "all" || u.role === tab) && (!q || `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q.toLowerCase())));
  const act = async (body) => { setErr(""); try { await api("/api/crm", body); r.refresh(); return true; } catch (e) { setErr(e.message); } };
  return (<>
    <p className="mb-4 text-sm text-brand/70">{count("customer")} customers · {count("admin")} administrators · {count("staff")} staff · {count("vendor")} vendors · {count("partner")} partners</p>
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {[["all", "All users"], ["customer", "Customers"], ["admin", "Admins"], ["staff", "Staff"], ["vendor", "Vendors"], ["partner", "Partners"]].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-full border px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider transition ${tab === k ? "border-brand bg-brand text-sky shadow-lg" : "border-white/80 bg-white/60 backdrop-blur"}`}>{l} ({count(k)})</button>)}
      <div className="relative ml-auto min-w-56"><Icon n="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand/40" /><input className={`${input} pl-9`} placeholder="Search users…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <button onClick={() => setAdd(true)} className={btnPrimary}><Icon n="plus" className="size-4" />Add user</button>
    </div>
    {err && <p role="alert" className="mb-3 rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
    <Card className="overflow-hidden !p-0">{shown.length ? <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
      <thead className="text-[11px] uppercase tracking-widest text-brand/60"><tr>{["User name", "Email address", "Current role", "Joined", "Change role", ""].map((h) => <th key={h} className="px-4 py-3.5 font-semibold">{h}</th>)}</tr></thead>
      <tbody>{shown.map((u) => { const nr = draft[u.id] ?? u.role; return (
        <tr key={u.id} className={`border-t border-white/70 hover:bg-white/50 ${u.active ? "" : "opacity-50"}`}>
          <td className="px-4 py-3"><span className="flex items-center gap-3"><Avatar name={u.name} /><span><b className="block leading-tight">{u.name || "—"}</b><span className="text-xs text-brand/60">{u.bookings} bookings{!u.active && " · deactivated"}</span></span></span></td>
          <td className="px-4 py-3">{u.email}</td>
          <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"><Icon n={RB[u.role]} className="size-3.5" />{u.role}</span></td>
          <td className="px-4 py-3 text-xs">{fmtDate(u.created_at)}</td>
          <td className="whitespace-nowrap px-4 py-3"><select value={nr} onChange={(e) => setDraft({ ...draft, [u.id]: e.target.value })} className={`${input} !w-auto !rounded-full !py-1.5`}>{ROLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select> <button disabled={nr === u.role} onClick={async () => (await act({ action: "user.role", id: u.id, role: nr })) && setDraft({ ...draft, [u.id]: undefined })} className={`${btnPrimary} !rounded-full !py-1.5`}>Update</button></td>
          <td className="whitespace-nowrap px-4 py-3 text-right"><button title="Reset password" onClick={() => setReset(u)} className="rounded-full p-2 hover:bg-white"><Icon n="lock" className="size-4" /></button><button title={u.active ? "Deactivate" : "Activate"} disabled={u.id === me} onClick={() => act({ action: "user.toggle", id: u.id })} className="rounded-full p-2 hover:bg-white disabled:opacity-30"><Icon n="eye" className="size-4" /></button><button title="Delete" disabled={u.id === me} onClick={() => confirm(`Delete ${u.name}?`) && act({ action: "user.delete", id: u.id })} className="rounded-full border border-brand/40 p-2 hover:bg-brand hover:text-white disabled:opacity-30"><Icon n="trash" className="size-4" /></button></td>
        </tr>); })}</tbody></table></div> : <div className="p-5"><Empty>No users here.</Empty></div>}</Card>
    {add && <Modal title="Add user" onClose={() => setAdd(false)}><form className="grid gap-3 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); if (await act({ action: "user.create", ...form })) { setAdd(false); setForm({ role: "customer" }); } }}>
      <Field label="Full name"><input required className={`${input} mt-1`} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Phone"><input type="tel" className={`${input} mt-1`} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
      <div className="sm:col-span-2"><Field label="Email (sign-in ID)"><input required type="email" className={`${input} mt-1`} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field></div>
      <Field label="Role"><select className={`${input} mt-1`} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{ROLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field><Field label="Password" hint="Min 8 characters"><input required type="password" minLength={8} className={`${input} mt-1`} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
      <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setAdd(false)} className={btnLine}>Cancel</button><button className={btnPrimary}>Create user</button></div></form></Modal>}
    {reset && <Modal title={`Reset password · ${reset.name}`} onClose={() => setReset(null)}><form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); if (await act({ action: "user.reset", id: reset.id, password: e.target.pw.value })) setReset(null); }}><Field label="New password" hint="They will be signed out everywhere."><input name="pw" required type="password" minLength={8} className={`${input} mt-1`} /></Field><div className="flex justify-end gap-2"><button type="button" onClick={() => setReset(null)} className={btnLine}>Cancel</button><button className={btnPrimary}>Reset</button></div></form></Modal>}
  </>);
}
