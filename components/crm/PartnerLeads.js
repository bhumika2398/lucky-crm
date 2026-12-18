"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, btnPrimary, Field, input } from "./kit";
import { eventTypes } from "@/lib/site";

export default function PartnerLeads() {
  const r = useRouter(); const [m, setM] = useState("");
  async function go(e) { e.preventDefault(); const f = e.target; try { await api("/api/crm", { action: "lead.create", ...Object.fromEntries(new FormData(f)) }); f.reset(); setM("Lead sent to the team."); r.refresh(); } catch (x) { setM(x.message); } }
  return (<form onSubmit={go} className="grid gap-3 sm:grid-cols-2"><Field label="Customer name"><input name="name" required className={`${input} mt-1`} /></Field><Field label="Phone"><input name="phone" type="tel" required className={`${input} mt-1`} /></Field>
    <Field label="Event type"><select name="event_type" className={`${input} mt-1`}>{eventTypes.map((e) => <option key={e}>{e}</option>)}</select></Field><Field label="Event date"><input name="event_date" type="date" className={`${input} mt-1`} /></Field>
    <div className="sm:col-span-2"><Field label="Notes"><textarea name="message" rows={3} className={`${input} mt-1`} /></Field></div>{m && <p className="text-sm font-semibold sm:col-span-2">{m}</p>}<button className={`${btnPrimary} sm:col-span-2`}>Send lead</button></form>);
}
