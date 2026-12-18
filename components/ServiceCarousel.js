"use client";
import Link from "next/link";
import { useRef } from "react";
import { money } from "@/lib/catalog";
import { wa } from "@/lib/site";
import { AddToCart } from "./cart";
import ImageSlot from "./ImageSlot";
import { button } from "./ui";
import { WishlistButton } from "./wishlist";

const arrow = "absolute top-[40%] z-10 grid size-12 place-items-center rounded-full bg-sky text-2xl text-ink shadow-lg transition hover:bg-white";

// Sliding row of service cards with previous / next buttons.
export default function ServiceCarousel({ items }) {
  const row = useRef(null);
  const slide = (direction) => row.current.scrollBy({ left: direction * row.current.firstElementChild.offsetWidth, behavior: "smooth" });

  return (
    <div className="relative">
      <div ref={row} className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-6 pt-1 [scrollbar-width:none]">
        {items.map((item) => (
          <article key={item.id} className="flex w-[85%] shrink-0 snap-start flex-col rounded-[2rem] border border-brand/10 bg-white p-5 shadow-[0_6px_20px_rgb(71_1_5/0.08)] sm:w-[46%] sm:p-8 lg:w-[30%]">
            <div className="relative">
            <Link href={item.href} className="block">
              <ImageSlot src={item.image} alt={item.name} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 85vw" className="aspect-square rounded-2xl" />
            </Link>
            <WishlistButton id={item.id} name={item.name} className="absolute right-3 top-3" />
            </div>
            <p className="mt-5 rounded-b-md bg-brand px-3 py-2.5 text-center text-xs font-semibold uppercase text-sky">{item.categoryTitle}</p>
            <h3 className="mt-5 text-xl !normal-case"><Link href={item.href}>{item.name}</Link></h3>
            <p className="mt-1 text-sm text-ink/60">{money(item.price)}</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-4">
              <a href={wa(`Is "${item.name}" available? My event date is: `)} target="_blank" rel="noopener noreferrer" className={`${button} !rounded-full`}>Check availability ↗</a>
              <AddToCart id={item.id} className="[&_button]:!rounded-full [&_button]:!bg-white [&_button]:!text-brand" />
            </div>
          </article>
        ))}
      </div>
      <button type="button" aria-label="Previous services" onClick={() => slide(-1)} className={`${arrow} left-0 lg:-left-6`}>‹</button>
      <button type="button" aria-label="Next services" onClick={() => slide(1)} className={`${arrow} right-0 lg:-right-6`}>›</button>
    </div>
  );
}
