"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, btnPrimary, Field, input } from "./kit";

export default function Announce() {
  const r = useRouter(); const [m, setM] = useState(""); 
  async function go(e) { e.preventDefault(); const f = e.target; try { await api("/api/crm", { action: "notif.create", ...Object.fromEntries(new FormData(f)) }); f.reset(); setM("Sent."); r.refresh(); } catch (x) { setM(x.message); } }
  return (<form onSubmit={go} className="space-y-3"><Field label="Send to"><select name="to" className={`${input} mt-1`}><option value="admin">Admin (a reminder to myself)</option><option value="vendor">All vendors</option><option value="partner">All tie-up partners</option><option value="customer">All customers</option><option value="all">Everyone</option></select></Field>
    <Field label="Title"><input name="title" required className={`${input} mt-1`} /></Field><Field label="Message"><textarea name="body" rows={3} className={`${input} mt-1`} /></Field>
    {m && <p className="text-sm font-semibold">{m}</p>}<button className={btnPrimary}>Send</button></form>);
}
