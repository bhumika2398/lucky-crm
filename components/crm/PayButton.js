"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, btnLine, btnPrimary, Card, inr } from "./kit";
import { openRazorpay } from "@/lib/razorpay-client";

export default function PayButton({ bookingId, balance, first, user }) {
  const r = useRouter(); const [m, setM] = useState("");
  async function pay(mode) {
    setM("Starting payment…");
    try {
      const o = await api("/api/crm", { action: "booking.payOnline", id: bookingId, mode });
      await openRazorpay(o, user, { onDone: () => { setM("Payment received. Thank you!"); r.refresh(); }, onMsg: setM });
    } catch (e) { setM(e.message); }
  }
  return (<Card title="Payment"><p className="mb-3 text-sm">Balance due: <b>{inr(balance)}</b></p><div className="flex flex-wrap gap-2"><button className={btnPrimary} onClick={() => pay("advance")}>{first ? "Pay advance" : "Pay balance"}</button>{first && <button className={btnLine} onClick={() => pay("full")}>Pay in full</button>}</div>{m && <p className="mt-3 text-sm font-semibold" role="status">{m}</p>}</Card>);
}
