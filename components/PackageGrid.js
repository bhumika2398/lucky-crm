"use client";
import { useState } from "react";
import { useCatalog } from "./catalog-context";
import { ItemCard } from "./Cards";
import { chip } from "./ui";

const tiers = [["", "All tiers"], ["basic", "Basic"], ["premium", "Premium"], ["luxury", "Luxury"]];

export default function PackageGrid() {
  const { packages } = useCatalog();
  const events = ["All events", ...new Set(packages.map((p) => p.eventType))];
  const [event, setEvent] = useState("All events");
  const [tier, setTier] = useState("");
  const shown = packages.filter((p) => (event === "All events" || p.eventType === event) && (!tier || p.tier === tier));
  return (
    <>
      <div className="mb-3 flex flex-wrap justify-center gap-2">
        {events.map((e) => <button key={e} type="button" aria-pressed={event === e} onClick={() => setEvent(e)} className={chip(event === e)}>{e}</button>)}
      </div>
      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {tiers.map(([value, label]) => <button key={label} type="button" aria-pressed={tier === value} onClick={() => setTier(value)} className={chip(tier === value)}>{label}</button>)}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{shown.map((p) => <ItemCard key={p.id} item={p} />)}</div>
    </>
  );
}
