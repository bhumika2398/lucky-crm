"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Re-fetches the server data every N seconds so dashboards stay live.
export default function LiveRefresh({ every = 20 }) {
  const r = useRouter(); const [t, setT] = useState(null);
  useEffect(() => { setT(new Date()); const i = setInterval(() => { r.refresh(); setT(new Date()); }, every * 1000); return () => clearInterval(i); }, [r, every]);
  return <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"><span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#0f766e] opacity-60" /><span className="relative inline-flex size-2.5 rounded-full bg-[#0f766e]" /></span>Live{t && <span className="font-normal normal-case tracking-normal text-brand/60"> · {t.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" })}</span>}</span>;
}
