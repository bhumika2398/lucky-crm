"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { useCatalog } from "./catalog-context";
import ImageSlot from "./ImageSlot";
import { chip } from "./ui";

export default function GalleryGrid() {
  const catalog = useCatalog();
  // The original blue and red sample photos stay on the home page only.
  const gallery = catalog.gallery.filter((g) => !g.src.startsWith("/images/new/"));
  const galleryFilters = [...new Set(gallery.map((g) => g.category))];
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState(null);
  const dialog = useRef(null);
  const shown = gallery.filter((g) => filter === "All" || g.category === filter);

  function open(item) {
    setActive(item);
    dialog.current.showModal();
  }

  return (
    <>
      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {["All", ...galleryFilters].map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={chip(filter === f)}>{f}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 lg:gap-6">
        {shown.map((g) => (
          <button key={g.src} type="button" onClick={() => open(g)} aria-label={`Open ${g.alt}`}>
            <ImageSlot src={g.src} alt={g.alt} sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-[4/5] rounded-2xl transition hover:-translate-y-1" />
          </button>
        ))}
      </div>
      {!shown.length && <p className="text-center text-ink/60">Photos for this category are coming soon.</p>}
      <dialog ref={dialog} onClick={(e) => e.target === dialog.current && dialog.current.close()} className="m-auto max-w-[92vw] rounded-2xl p-3 backdrop:bg-ink/85">
        {active && <Image src={active.src} alt={active.alt} width={900} height={1125} className="max-h-[75vh] w-auto rounded-xl" />}
        <form method="dialog" className="mt-3 flex items-center justify-between gap-4 text-sm">
          <span>{active?.category} · sample image</span>
          <button className="rounded-full bg-brand px-4 py-2 font-semibold text-white">Close</button>
        </form>
      </dialog>
    </>
  );
}
