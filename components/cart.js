"use client";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { button } from "./ui";

// The cart and wishlist live in the browser, so they survive page changes and return visits.
const listeners = new Set();
const memory = {};

function write(key, value) {
  memory[key] = JSON.stringify(value);
  try { localStorage.setItem(key, memory[key]); } catch {}
  listeners.forEach((l) => l());
}
function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

// A saved list and a function to replace it.
export function useStoredList(key) {
  const read = () => {
    try { return localStorage.getItem(key) || "[]"; } catch { return memory[key] || "[]"; }
  };
  const stored = useSyncExternalStore(subscribe, read, () => "[]");
  const list = useMemo(() => {
    try { const v = JSON.parse(stored); return Array.isArray(v) ? v : []; } catch { return []; }
  }, [stored]);
  return [list, (value) => write(key, value)];
}

export function useCart() {
  const [lines, write] = useStoredList("ocbl_cart");
  return {
    lines,
    count: lines.reduce((n, l) => n + (l.qty || 1), 0),
    add: (id, qty = 1) => write(lines.some((l) => l.id === id) ? lines.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...lines, { id, qty }]),
    update: (id, patch) => write(lines.map((l) => (l.id === id ? { ...l, ...patch } : l))),
    remove: (id) => write(lines.filter((l) => l.id !== id)),
    clear: () => write([]),
  };
}

export function AddToCart({ id, withQty = false, className = "" }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {withQty && (
        <input type="number" min="1" max="999" value={qty} aria-label="Quantity" onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="w-16 rounded-lg border border-ink/20 px-2 py-2 text-sm" />
      )}
      <button type="button" onClick={() => { add(id, qty); setAdded(true); }} className={`${button} flex-1 whitespace-nowrap`}>
        {added ? "Added ✓" : "Add to Cart"}
      </button>
    </div>
  );
}

export function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative grid size-10 place-items-center rounded-full hover:bg-ink/10">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.5 12h11L21 7H6" />
      </svg>
      {count > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-brand px-1 text-center text-[11px] font-bold leading-5 text-white">{count}</span>}
    </Link>
  );
}
