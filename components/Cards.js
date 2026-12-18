import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/catalog";
import { wa } from "@/lib/site";
import { AddToCart } from "./cart";
import ImageSlot from "./ImageSlot";
import { buttonLine, card } from "./ui";
import { WishlistButton } from "./wishlist";

const four = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";

export function CategoryTile({ category }) {
  return (
    <Link href={`/services/${category.slug}`} className="group block text-center">
      <span className="relative isolate block aspect-square overflow-hidden rounded-full bg-brand">
        <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-110" />
      </span>
      <span className="mt-4 block text-sm font-medium leading-snug sm:text-lg">{category.title}</span>
    </Link>
  );
}

// Tall card with the name in the bottom corner. `tone` colours the frame and the label area.
export function PackageCard({ item, tone }) {
  return (
    <div className="relative grid">
    <Link href={item.href} className={`group block rounded-2xl p-2 transition hover:-translate-y-1 hover:shadow-xl ${tone}`}>
      <span className="relative block aspect-[3/4] overflow-hidden rounded-xl">
        <Image src={item.image} alt="" fill sizes={four} className="object-cover transition duration-500 group-hover:scale-105" />
      </span>
      <span className="block px-2 pb-2 pt-3">
        <span className="block font-display text-sm font-semibold leading-snug sm:text-lg">{item.name}</span>
        <small className="mt-1 block text-xs">{money(item.price)}</small>
      </span>
    </Link>
    <WishlistButton id={item.id} name={item.name} className="absolute right-4 top-4" />
    </div>
  );
}

// Photo card with the text on top of the image.
export function OverlayCard({ href, image, title, price, text, badge, square = false }) {
  return (
    <Link href={href} className={`group relative block overflow-hidden rounded-2xl bg-ink text-white ${square ? "aspect-square" : "aspect-[3/4] sm:aspect-[4/3]"}`}>
      <Image src={image} alt="" fill sizes={four} className="object-cover transition duration-500 group-hover:scale-105" />
      <span className="absolute inset-0 bg-gradient-to-b from-transparent from-20% to-[#470105]/90" />
      {badge && <span className="absolute left-3 top-3 rounded-full bg-brand text-white px-3 py-1 text-[10px] font-bold uppercase">{badge}</span>}
      <span className="absolute inset-x-4 bottom-4">
        <span className={`block font-display font-semibold ${square ? "text-base" : "text-xl"}`}>{title}</span>
        {price && <span className="mt-1 block font-semibold">{price}</span>}
        {text && <span className="mt-1 line-clamp-2 text-xs text-white/80">{text}</span>}
        {!square && <span className="mt-2 block text-xs font-semibold">View Details →</span>}
      </span>
    </Link>
  );
}

// Used for services, packages and add-ons.
export function ItemCard({ item }) {
  const isAddon = item.kind === "Add-on";
  return (
    <article className={`${card} transition hover:-translate-y-1 hover:shadow-xl`}>
      <div className="relative">
        <ImageSlot src={item.image} alt={item.name} sizes={four} />
        <WishlistButton id={item.id} name={item.name} className="absolute right-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <p className="text-[11px] uppercase tracking-wide text-ink/50">{item.categoryTitle || item.eventType || item.kind}</p>
        <h3 className="font-display text-lg font-semibold uppercase leading-tight">{item.name}</h3>
        <p className="font-display text-xl font-semibold text-brand">{money(item.price)}</p>
        <p className="line-clamp-2 text-xs text-ink/60">{item.text}</p>
        {item.includes && (
          <ul className="space-y-1 text-xs">{item.includes.map((x) => <li key={x} className="before:mr-2 before:text-brand before:content-['♥']">{x}</li>)}</ul>
        )}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          {!isAddon && <Link href={item.href} className={`${buttonLine} !px-2`}>View Details</Link>}
          <a href={wa(`Is "${item.name}" available? My event date is: `)} target="_blank" rel="noopener noreferrer" className={`${buttonLine} !px-2 ${isAddon ? "col-span-2" : ""}`}>Check date</a>
          <AddToCart id={item.id} withQty={isAddon} className="col-span-2" />
        </div>
      </div>
    </article>
  );
}
