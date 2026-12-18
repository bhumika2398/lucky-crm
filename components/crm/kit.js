"use client";
import { useEffect } from "react";
import { fmtDate, inr } from "@/lib/format";
export { fmtDate, inr };

const P = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z", spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z", box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  plus: "M12 5v14M5 12h14", smile: "M12 21a9 9 0 100-18 9 9 0 000 18zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01", image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01",
  tag: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01", gift: "M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8S10 3 7.5 4.5 8 8 12 8zm0 0s2-5 4.5-3.5S16 8 12 8z", truck: "M2 6h12v10H2zM14 9h4l4 4v3h-8zM6 19a2 2 0 100-4 2 2 0 000 4zM18 19a2 2 0 100-4 2 2 0 000 4z",
  link: "M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z", help: "M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9a2.5 2.5 0 114 2c-1 .7-1.5 1-1.5 2M12 17h.01",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0", shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2", refresh: "M20 11a8 8 0 10-2.3 5.7M20 4v7h-7", lock: "M6 11h12v10H6zM8 11V7a4 4 0 018 0v4", bolt: "M13 2L4 14h7l-1 8 9-12h-7z", arrowr: "M5 12h14M13 6l6 6-6 6", arrowu: "M12 19V5M6 11l6-6 6 6", arrowd: "M12 5v14M6 13l6 6 6-6",
  home: "M3 11l9-8 9 8M5 10v10h14V10", inbox: "M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5", cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", card: "M2 6h20v12H2zM2 10h20", bell: "M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4",
  gear: "M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-2V4h-4v2L9 7 7 6 5 10l2 1v2l-2 1 2 4 2-1 2 2v2h4v-2l2-2 2 1 2-4z", users: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 11a3 3 0 100-6M22 21a6 6 0 00-4-5.6", out: "M9 4H4v16h5M16 8l4 4-4 4M20 12H9",
  edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", copy: "M9 9h11v11H9zM5 15V5h10", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", check: "M5 12l5 5 9-10", x: "M6 6l12 12M18 6L6 18", up: "M12 16V4M6 10l6-6 6 6M4 20h16", search: "M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5", menu: "M4 6h16M4 12h16M4 18h16", download: "M12 4v12M6 10l6 6 6-6M4 20h16", chart: "M4 20V10M10 20V4M16 20v-8M22 20H2", pin: "M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z", phone: "M5 4h4l2 5-2 1a11 11 0 005 5l1-2 5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
};
export const Icon = ({ n, className = "size-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] || P.spark} /></svg>
);

export const btn = "inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider transition disabled:opacity-50";
export const btnPrimary = `${btn} border-brand bg-brand text-sky hover:bg-sky hover:text-brand hover:border-sky`;
export const btnLine = `${btn} border-white/80 bg-white/60 text-brand backdrop-blur hover:bg-white hover:border-brand/40`;
export const btnDanger = `${btn} border-brand/30 bg-white text-brand hover:bg-brand hover:text-white`;
export const input = "w-full rounded-xl border border-white/80 bg-white/70 px-3.5 py-2.5 text-sm font-normal text-brand shadow-inner shadow-brand/5 backdrop-blur placeholder:text-brand/40 focus:border-brand/40 focus:bg-white focus:outline-2 focus:outline-sky";

export const Card = ({ children, className = "", title, action }) => (
  <section className={`glass rounded-3xl ${className}`}>
    {(title || action) && <header className="flex items-center justify-between gap-3 border-b border-white/60 px-5 py-3.5"><h2 className="font-display text-sm font-semibold uppercase tracking-widest">{title}</h2>{action}</header>}
    <div className="p-5">{children}</div>
  </section>
);

const ACC = { rose: "from-[#be3455] to-[#e8789a]", blue: "from-[#405e76] to-[#7fa9c4]", amber: "from-[#c97a00] to-[#f2b84b]", teal: "from-[#0f766e] to-[#4fc3b0]", violet: "from-[#6d4aa8] to-[#a98be0]", wine: "from-[#470105] to-[#9b2335]" };
export const Stat = ({ label, value, icon, hint, accent = "wine" }) => (
  <div className="glass group flex items-center gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5">
    <span className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${ACC[accent]}`}><Icon n={icon} /></span>
    <div className="min-w-0"><p className="font-display text-3xl font-semibold leading-none">{value}</p><p className="mt-1 truncate text-xs uppercase tracking-widest text-brand/60">{label}</p>{hint && <p className="truncate text-xs text-sky-deep">{hint}</p>}</div>
  </div>
);
export const Avatar = ({ name = "?", className = "size-9" }) => { const i = String(name).split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(); return <span className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#470105] to-[#be3455] font-display text-xs font-semibold text-sky ${className}`}>{i}</span>; };

const TONE = { new: "bg-brand text-sky", in_progress: "bg-sky-deep text-white", responded: "bg-sky text-brand", closed: "bg-brand/10 text-brand/60", pending: "bg-sky/40 text-brand", confirmed: "bg-brand text-sky", completed: "bg-sky-deep text-white", cancelled: "bg-brand/10 text-brand/50 line-through", active: "bg-sky text-brand", inactive: "bg-brand/10 text-brand/60", paid: "bg-sky text-brand", created: "bg-brand/10 text-brand/60" };
export const Badge = ({ v, children }) => <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${TONE[v] || "bg-brand/10 text-brand"}`}>{children ?? String(v).replace("_", " ")}</span>;

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); document.body.style.overflow = "hidden"; return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; }; }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-brand/40 p-3 backdrop-blur-md" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`max-h-[92vh] w-full overflow-auto glass-strong rounded-3xl shadow-2xl ${wide ? "max-w-3xl" : "max-w-xl"}`}>
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-brand/10 bg-white/80 px-5 py-3.5 backdrop-blur"><h2 className="font-display text-base font-semibold uppercase tracking-widest">{title}</h2><button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 hover:bg-brand/5"><Icon n="x" /></button></header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export const Empty = ({ children }) => <p className="rounded-xl border-2 border-dashed border-brand/20 p-8 text-center text-sm text-brand/60">{children}</p>;
export const PageHead = ({ title, sub, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-4xl leading-none">{title}</h1>{sub && <p className="mt-1.5 text-sm text-brand/60">{sub}</p>}</div><div className="flex flex-wrap gap-2">{children}</div></div>
);
export const Field = ({ label, hint, children }) => <label className="block text-xs font-semibold uppercase tracking-wider text-brand/70">{label}{children}{hint && <span className="mt-1 block text-[11px] font-normal normal-case tracking-normal text-brand/50">{hint}</span>}</label>;

export async function api(url, body, method = "POST") {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
