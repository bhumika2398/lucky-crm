"use client";
import { useState } from "react";
import { wa } from "@/lib/site";
import { submitInquiry } from "./EnquiryForm";
import { button, field } from "./ui";

export default function DateEnquiry({ name }) {
  const [msg, setMsg] = useState("");
  async function send(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setMsg("");
    // Date checks only need a name and phone to be saved as a lead; ask for them inline.
    const who = data.get("who"), phone = data.get("phone");
    try {
      const ref = await submitInquiry({ name: who, phone, event_type: name, event_date: data.get("date"), venue: data.get("place"), message: `Is "${name}" available on this date?`, source: "date-check" });
      window.open(wa(`Is "${name}" available?\nDate: ${data.get("date")}\nLocation: ${data.get("place")}\nRef: ${ref}`), "_blank", "noopener,noreferrer");
      setMsg(`Sent! Reference ${ref}. We will confirm availability shortly.`);
    } catch (err) { setMsg(err.message); }
  }
  return (
    <form onSubmit={send} className="mt-8 grid gap-3 rounded-2xl shadow-[0_4px_20px_rgb(23_23_23/0.07)] p-5 text-sm font-semibold sm:grid-cols-2">
      <label>Your name<input name="who" required className={field} /></label>
      <label>Phone<input name="phone" type="tel" required className={field} /></label>
      <label>Event date<input name="date" type="date" required className={field} /></label>
      <label>Event location<input name="place" required className={field} /></label>
      <button className={`${button} sm:col-span-2`}>Check availability</button>
      {msg && <p role="status" className="font-normal sm:col-span-2">{msg}</p>}
    </form>
  );
}
