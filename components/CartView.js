"use client";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/catalog";
import { openRazorpay } from "@/lib/razorpay-client";
import { useCatalog } from "./catalog-context";
import { eventTypes, wa } from "@/lib/site";
import { useCart } from "./cart";
import ImageSlot from "./ImageSlot";
import { button, field } from "./ui";

async function post(url, body) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
const savedRef = () => { try { return localStorage.getItem("ocbl_ref") || ""; } catch { return ""; } };

export default function CartView({ paymentsEnabled }) {
  const cart = useCart();
  const { summarise } = useCatalog();
  const { items, subtotal, total } = summarise(cart.lines);
  const [status, setStatus] = useState("");
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState(null); // { code, amount } once validated
  const [couponMsg, setCouponMsg] = useState("");
  const [booked, setBooked] = useState(null);
  const discount = coupon?.amount || 0;
  const final = total == null ? null : total - discount;
  const canPay = paymentsEnabled && total != null;

  async function applyCoupon() {
    setCouponMsg(""); setCoupon(null);
    try { const d = await post("/api/discount", { code, lines: cart.lines }); setCoupon(d); setCouponMsg(`${d.code} applied: you save ${money(d.amount)}`); }
    catch (e) { setCouponMsg(e.message); }
  }

  if (booked && !items.length) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl p-8 text-center shadow-[0_4px_20px_rgb(71_1_5/0.1)]">
        <p className="script text-4xl text-brand">Thank you!</p>
        <h2 className="my-2 text-4xl">Request received</h2>
        <p className="text-ink/70">Your reference is <b className="font-display text-xl text-brand">{booked}</b>. Keep it to track your booking live.</p>
        {status && <p role="status" className="mt-3 rounded-xl bg-brand/5 p-3 text-sm">{status}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/track" className={button}>Track my booking</Link><Link href="/crm-login" className="rounded-lg border border-brand px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider">Create an account</Link></div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="text-center">
        <p className="mb-5 text-ink/70">Your cart is empty.</p>
        <Link href="/services" className={button}>Explore Services</Link>
      </div>
    );
  }

  const details = (form) => Object.fromEntries(new FormData(form));

  // Always saves the booking in the CRM first, so the lead is never lost if WhatsApp is not sent.
  function payload(form, pay, mode) {
    const f = details(form);
    return { lines: cart.lines, code: coupon?.code || "", ref: savedRef(), pay, mode,
      customer: { name: f.Name, phone: f.Mobile, email: f.Email, event_type: f["Event type"], event_date: f["Event date"], venue: f.Venue, guests: f.Guests, notes: f.Notes } };
  }

  async function enquire(form) {
    setStatus("Saving your request…");
    try {
      const out = await post("/api/checkout", payload(form, false));
      const d = details(form);
      const lines = items.map((i) => `• ${i.kind}: ${i.name} x${i.qty} (${i.price == null ? "quote needed" : money(i.price * i.qty)})${i.note ? ` - ${i.note}` : ""}`);
      const info = Object.entries(d).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
      const estimate = final == null ? (subtotal ? `${money(subtotal)} plus items to be quoted` : "To be quoted") : money(final);
      window.open(wa(["New enquiry from the website", `Reference: ${out.ref}`, ...lines, coupon ? `Coupon: ${coupon.code} (-${money(discount)})` : "", `Estimated total: ${estimate}`, "", ...info].filter((x) => x !== "").join("\n")), "_blank", "noopener,noreferrer");
      setBooked(out.ref); cart.clear();
      setStatus("");
    } catch (error) { setStatus(error.message); }
  }

  async function pay(form, mode) {
    const customer = details(form);
    setStatus("Starting payment…");
    try {
      const order = await post("/api/checkout", payload(form, true, mode));
      setBooked(order.ref);
      await openRazorpay(order, { name: customer.Name, phone: customer.Mobile, email: customer.Email }, {
        onDone: () => { cart.clear(); setStatus(""); },
        onMsg: setStatus,
      });
    } catch (error) { setStatus(error.message); }
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        {items.map((i) => (
          <article key={i.id} className="flex gap-4 rounded-2xl shadow-[0_4px_20px_rgb(23_23_23/0.07)] p-4">
            <ImageSlot src={i.image} alt={i.name} sizes="96px" className="size-24 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="text-xs uppercase text-ink/60">{i.kind}</p>
              <h2 className="font-semibold">{i.name}</h2>
              <p className="text-brand">{money(i.price)}</p>
              <label className="mt-2 block text-xs">Options or variation
                <input value={i.note} onChange={(e) => cart.update(i.id, { note: e.target.value })} className={field} placeholder="Colour, theme, size…" />
              </label>
              <div className="mt-2 flex items-center justify-between">
                <label className="text-xs">Qty
                  <input type="number" min="1" max="999" value={i.qty} onChange={(e) => cart.update(i.id, { qty: Math.max(1, Number(e.target.value) || 1) })} className="ml-2 w-16 rounded-lg border border-ink/20 px-2 py-1" />
                </label>
                <button type="button" onClick={() => cart.remove(i.id)} className="font-semibold text-brand">Remove</button>
              </div>
            </div>
          </article>
        ))}
        <div className="rounded-2xl shadow-[0_4px_20px_rgb(23_23_23/0.07)] p-5 text-sm">
          <p className="flex justify-between"><span>Subtotal of priced items</span><span>{subtotal ? money(subtotal) : "—"}</span></p>
          {discount > 0 && <p className="mt-2 flex justify-between"><span>Discount ({coupon.code})</span><span>−{money(discount)}</span></p>}
          <p className="mt-2 flex justify-between text-lg font-bold"><span>Total</span><span>{money(final)}</span></p>
          <div className="mt-4 flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code" className={field + " !mt-0"} /><button type="button" onClick={applyCoupon} disabled={!code} className="rounded-lg border border-brand px-4 font-display text-xs font-semibold uppercase tracking-wider disabled:opacity-50">Apply</button></div>
          {couponMsg && <p role="status" className="mt-2 text-xs">{couponMsg}</p>}
        </div>
        <div className="flex flex-wrap gap-4 text-sm font-semibold text-brand">
          <Link href="/services" className="font-semibold text-brand">Continue shopping</Link>
          <Link href="/add-ons" className="font-semibold text-brand">Add extras</Link>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); const action = e.nativeEvent.submitter?.value; if (action === "pay" || action === "full") pay(e.currentTarget, action === "full" ? "full" : "advance"); else enquire(e.currentTarget); }} className="grid gap-4 rounded-2xl shadow-[0_4px_20px_rgb(23_23_23/0.07)] p-6 text-sm font-semibold sm:grid-cols-2">
        <h2 className="font-display text-2xl uppercase sm:col-span-2">Your event details</h2>
        <label>Name *<input name="Name" required autoComplete="name" className={field} /></label>
        <label>Mobile number *<input name="Mobile" type="tel" required autoComplete="tel" pattern="[0-9+ ]{10,15}" className={field} /></label>
        <label className="sm:col-span-2">Email (recommended)<input name="Email" type="email" autoComplete="email" className={field} /></label>
        <label>Event type<select name="Event type" className={field}>{eventTypes.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Event date *<input name="Event date" type="date" required onFocus={(e) => { e.target.min = new Date().toLocaleDateString("en-CA"); }} className={field} /></label>
        <label className="sm:col-span-2">Venue / location *<input name="Venue" required className={field} /></label>
        <label>Approximate guests<input name="Guests" type="number" min="1" className={field} /></label>
        <label className="sm:col-span-2">Special requirements<textarea name="Notes" rows={3} maxLength={250} className={field} /></label>
        <label className="flex items-start gap-2 font-normal sm:col-span-2">
          <input type="checkbox" required className="mt-1 accent-brand" />
          <span>I have read the <Link href="/policies/terms" className="font-semibold text-brand">Terms</Link>, <Link href="/policies/privacy" className="font-semibold text-brand">Privacy Policy</Link> and <Link href="/policies/refund" className="font-semibold text-brand">Refund & Cancellation</Link> pages.</span>
        </label>
        <button value="whatsapp" className={`${button} sm:col-span-2`}>Send enquiry (saved + WhatsApp)</button>
        <button value="pay" disabled={!canPay} className="rounded-full border border-brand bg-brand text-white px-6 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2">Pay advance online (Razorpay)</button>
        {canPay && <button value="full" className="rounded-full border border-brand px-6 py-3 font-semibold text-brand sm:col-span-2">Pay in full online</button>}
        {!canPay && <p className="font-normal text-ink/60 sm:col-span-2">{paymentsEnabled ? "Online payment opens once every item in your cart has a confirmed price." : "Online payment is not available yet. Send your enquiry and we will confirm price and payment."}</p>}
        {status && <p role="status" className="rounded-xl bg-brand/5 p-3 sm:col-span-2">{status}</p>}
      </form>
    </div>
  );
}
