"use client";
import { useState } from "react";
import { eventTypes, wa } from "@/lib/site";
import { button, field } from "./ui";

// Saves the inquiry in the CRM first, then offers WhatsApp so the team can reply instantly.
export async function submitInquiry(data) {
  let ref = ""; try { ref = localStorage.getItem("ocbl_ref") || ""; } catch {}
  const res = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, ref }) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error || "Could not send. Please call or WhatsApp us.");
  return out.ref;
}

export default function EnquiryForm() {
  const [state, setState] = useState({ busy: false, ref: "", error: "" });
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget, fd = new FormData(form);
    setState({ busy: true, ref: "", error: "" });
    try {
      const ref = await submitInquiry({ name: fd.get("Name"), phone: fd.get("Phone"), email: fd.get("Email"), event_type: fd.get("Event type"), event_date: fd.get("Date"), venue: fd.get("Venue"), message: fd.get("Message"), website: fd.get("website") });
      const lines = [...fd].filter(([k, v]) => v && k !== "website").map(([k, v]) => `${k}: ${v}`);
      window.open(wa(`New enquiry (${ref})\n${lines.join("\n")}`), "_blank", "noopener,noreferrer");
      form.reset(); setState({ busy: false, ref, error: "" });
    } catch (err) { setState({ busy: false, ref: "", error: err.message }); }
  }
  return (
    <form onSubmit={send} className="grid gap-4 rounded-2xl shadow-[0_4px_20px_rgb(23_23_23/0.07)] p-6 text-sm font-semibold shadow-sm sm:grid-cols-2">
      <label>Your name *<input name="Name" required className={field} /></label>
      <label>Phone number *<input name="Phone" type="tel" required className={field} /></label>
      <label className="sm:col-span-2">Email<input name="Email" type="email" className={field} /></label>
      <label>Event type<select name="Event type" className={field}>{eventTypes.map((o) => <option key={o}>{o}</option>)}</select></label>
      <label>Event date<input name="Date" type="date" className={field} /></label>
      <label className="sm:col-span-2">Venue / location<input name="Venue" className={field} /></label>
      <label className="sm:col-span-2">Message<textarea name="Message" rows={4} className={field} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button disabled={state.busy} className={`${button} sm:col-span-2`}>{state.busy ? "Sending…" : "Send enquiry"}</button>
      {state.ref && <p role="status" className="rounded-xl bg-sky/40 p-3 font-normal sm:col-span-2">Thank you! Your enquiry <b>{state.ref}</b> has reached our team. WhatsApp opened so you can message us directly too.</p>}
      {state.error && <p role="alert" className="rounded-xl bg-brand/10 p-3 font-normal sm:col-span-2">{state.error}</p>}
    </form>
  );
}
