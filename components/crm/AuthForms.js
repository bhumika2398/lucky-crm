"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, btnPrimary, Field, input } from "./kit";

const PORTALS = [["admin", "Admin", "admin@oneclickbylucky.local", "ChangeMe@123"], ["staff", "Staff", "staff@demo.in", "Demo@12345"], ["vendor", "Vendor", "vendor@demo.in", "Demo@12345"], ["customer", "Customer / Partner", "priya.sharma@example.com", "Demo@12345"]];

export function LoginForm({ demo, initial }) {
  const [as, setAs] = useState(PORTALS.some((p) => p[0] === initial) ? initial : "admin"); const [fill, setFill] = useState(null);
  const portal = PORTALS.find((p) => p[0] === as);
  const r = useRouter(); const [mode, setMode] = useState("login"); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { const d = await api(`/api/auth/${mode}`, { ...Object.fromEntries(new FormData(e.target)), as }); r.push(d.to); r.refresh(); } catch (x) { setErr(x.message); setBusy(false); }
  }
  return (
    <form onSubmit={go} className="space-y-4 [&_input]:!border-brand/25">
      {mode === "login" && <div role="tablist" aria-label="Sign in as" className="grid grid-cols-[1fr_1fr_1fr_1.6fr] gap-1 rounded-xl bg-brand/5 p-1">{PORTALS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={as === k} onClick={() => { setAs(k); setFill(null); setErr(""); }} className={`rounded-lg px-1 py-2 text-xs font-semibold transition ${as === k ? "bg-brand text-sky shadow" : "hover:bg-white"}`}>{l}</button>)}</div>}
      {mode === "register" && <><Field label="Full name"><input name="name" required className={`${input} mt-1`} autoComplete="name" /></Field><Field label="Phone"><input name="phone" type="tel" required className={`${input} mt-1`} autoComplete="tel" /></Field></>}
      <Field label="Email"><input key={`e-${as}-${fill}`} name="email" type="email" required defaultValue={fill ? portal[2] : ""} className={`${input} mt-1`} autoComplete="email" /></Field>
      <Field label="Password" hint={mode === "register" ? "At least 8 characters" : undefined}><input key={`p-${as}-${fill}`} name="password" type="password" required defaultValue={fill ? portal[3] : ""} minLength={mode === "register" ? 8 : 1} className={`${input} mt-1`} autoComplete={mode === "login" ? "current-password" : "new-password"} /></Field>
      {err && <p role="alert" className="rounded-lg bg-brand/10 p-3 text-sm">{err}</p>}
      <button className={`${btnPrimary} w-full !py-3`} disabled={busy}>{busy ? "Please wait…" : mode === "login" ? `Sign in as ${portal[1]}` : "Create account"}</button>
      {demo && mode === "login" && <button type="button" onClick={() => setFill(Date.now())} className="w-full text-center text-xs font-semibold underline">Fill in the demo {portal[1]} login</button>}
      <p className="text-center text-sm">{mode === "login" ? <>New customer? <button type="button" className="font-semibold underline" onClick={() => { setAs("customer"); setMode("register"); }}>Create an account</button></> : <>Have an account? <button type="button" className="font-semibold underline" onClick={() => setMode("login")}>Sign in</button></>}</p>
      <p className="text-center text-xs text-brand/60">Staff, vendors and partners: use the email your admin registered. <Link href="/" className="underline">Back to website</Link></p>
    </form>
  );
}

export function PasswordForm({ forced }) {
  const r = useRouter(); const [msg, setMsg] = useState(null); const [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault(); const f = e.target; const d = Object.fromEntries(new FormData(f));
    if (d.next !== d.confirm) return setMsg({ bad: 1, t: "The new passwords do not match." });
    setBusy(true); setMsg(null);
    try { const out = await api("/api/auth/password", d); f.reset(); setMsg({ t: "Password changed. Other devices were signed out." }); if (forced) { r.push(out.to); r.refresh(); } } catch (x) { setMsg({ bad: 1, t: x.message }); }
    setBusy(false);
  }
  return (
    <form onSubmit={go} className="max-w-md space-y-4">
      <Field label="Current password"><input name="current" type="password" required className={`${input} mt-1`} autoComplete="current-password" /></Field>
      <Field label="New password" hint="8+ characters with a letter and a number"><input name="next" type="password" required minLength={8} className={`${input} mt-1`} autoComplete="new-password" /></Field>
      <Field label="Confirm new password"><input name="confirm" type="password" required minLength={8} className={`${input} mt-1`} autoComplete="new-password" /></Field>
      {msg && <p role="alert" className={`rounded-lg p-3 text-sm ${msg.bad ? "bg-brand/10" : "bg-sky"}`}>{msg.t}</p>}
      <button className={btnPrimary} disabled={busy}>{busy ? "Saving…" : "Change password"}</button>
    </form>
  );
}
