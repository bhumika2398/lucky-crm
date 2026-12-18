"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ItemCard } from "./Cards";
import { field } from "./ui";

// Re-mounts when the header search changes the address.
export default function Browser(props) {
  const q = useSearchParams().get("q") || "";
  return <Results key={q} initial={q} {...props} />;
}

// Search, filter and sort. Price controls appear only when there are prices.
function Results({ initial, items, groups, groupKey, groupLabel }) {
  const [query, setQuery] = useState(initial);
  const [group, setGroup] = useState("");
  const [max, setMax] = useState("");
  const [min, setMin] = useState("");
  const [sort, setSort] = useState("");
  const [open, setOpen] = useState(false);
  const hasPrices = items.some((i) => i.price != null);

  const shown = items.filter((i) =>
    (!group || i[groupKey] === group) &&
    `${i.name} ${i.categoryTitle || i.eventType || ""}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!min || (i.price != null && i.price >= Number(min))) &&
    (!max || (i.price != null && i.price <= Number(max))),
  );
  if (sort === "az") shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "low" || sort === "high") {
    const dir = sort === "low" ? 1 : -1;
    shown.sort((a, b) => (a.price == null) - (b.price == null) || dir * ((a.price ?? 0) - (b.price ?? 0)));
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[260px_1fr]">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="rounded-full border border-brand bg-brand text-white py-2.5 text-sm font-semibold lg:hidden">
        {open ? "Hide filters" : "Search & filters"}
      </button>
      <aside className={`${open ? "block" : "hidden"} space-y-4 rounded-2xl shadow-[0_4px_20px_rgb(23_23_23/0.07)] p-5 text-sm font-semibold lg:block`}>
        <h2 className="font-display text-lg uppercase">Filter by</h2>
        <label className="block">Search<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={field} /></label>
        <fieldset>
          <legend className="mb-1 text-xs uppercase text-brand">{groupLabel}</legend>
          {[["", "All"], ...groups].map(([value, label]) => (
            <label key={value} className="flex gap-2 py-1 font-medium">
              <input type="radio" name="group" checked={group === value} onChange={() => setGroup(value)} className="accent-brand" />{label}
            </label>
          ))}
        </fieldset>
        {hasPrices && (
          <div className="grid grid-cols-2 gap-2">
            <label>Min ₹<input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} className={field} /></label>
            <label>Max ₹<input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} className={field} /></label>
          </div>
        )}
      </aside>
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p role="status">{shown.length} results</p>
          <label>Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="ml-2 rounded-lg border border-ink/20 bg-white px-3 py-1.5">
              <option value="">Recommended</option>
              <option value="az">Name A to Z</option>
              {hasPrices && <option value="low">Price: Low to High</option>}
              {hasPrices && <option value="high">Price: High to Low</option>}
            </select>
          </label>
        </div>
        {shown.length ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{shown.map((i) => <ItemCard key={i.id} item={i} />)}</div>
        ) : (
          <p className="rounded-2xl bg-brand/5 p-8 text-center">Nothing matches. Try a different search.</p>
        )}
      </div>
    </div>
  );
}
