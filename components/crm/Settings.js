"use client";
import { useState } from "react";
import { api, Badge, btnPrimary, Field, input } from "./kit";

export default function Settings({ advance, razorpay, webhook }) {
  const [v, setV] = useState(advance); const [m, setM] = useState("");
  return (<div className="space-y-4">
    <Field label="Advance payment %" hint="Share of the total customers pay online to confirm a booking"><input type="number" min="1" max="100" className={`${input} mt-1`} value={v} onChange={(e) => setV(e.target.value)} /></Field>
    <button className={btnPrimary} onClick={async () => { try { await api("/api/admin/settings", { advance_percent: v }); setM("Saved."); } catch (e) { setM(e.message); } }}>Save</button>{m && <span className="ml-3 text-sm font-semibold">{m}</span>}
    <ul className="space-y-2 border-t border-brand/10 pt-4 text-sm"><li className="flex justify-between">Razorpay checkout <Badge v={razorpay ? "active" : "inactive"}>{razorpay ? "Enabled" : "Off"}</Badge></li><li className="flex justify-between">Razorpay webhook secret <Badge v={webhook ? "active" : "inactive"}>{webhook ? "Set" : "Missing"}</Badge></li></ul>
    <p className="text-xs text-brand/60">Add keys in <code>.env.local</code>: PAYMENTS_ENABLED=true, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET. See .env.example.</p></div>);
}
