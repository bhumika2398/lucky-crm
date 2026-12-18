"use client";
import { useEffect } from "react";

// Remembers a tie-up partner's ?ref=CODE so their later enquiries and bookings are credited to them.
export default function RefCapture() {
  useEffect(() => {
    const r = new URLSearchParams(location.search).get("ref");
    if (r && /^[\w-]{3,30}$/.test(r)) try { localStorage.setItem("ocbl_ref", r.toUpperCase()); } catch {}
  }, []);
  return null;
}
