import Image from "next/image";
import menu from "@/lib/south-indian-menu.json";
import { card, Heading, wrap } from "./ui";

// South Indian menu shown on the Food & Catering page. Dishes without an accurate photo are listed by name.
// Dish photos are free-licence stand-ins; swap them for your own food photography when available.
const SHOW_PHOTOS = true;

export default function SouthIndianMenu() {
  const credits = menu.flatMap((g) => g.dishes.filter((d) => SHOW_PHOTOS && d.image));
  return (
    <section className={`${wrap} pb-14`}>
      <Heading kicker="Catering menu" title="South Indian dishes" />
      {menu.map((group) => (
        <div key={group.title} className="mb-10">
          <h3 className="mb-4 font-display text-lg font-semibold uppercase">{group.title}</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {group.dishes.filter((d) => SHOW_PHOTOS && d.image).map((d) => (
              <figure key={d.name} className={card}>
                <span className="relative block aspect-[4/3]">
                  <Image src={d.image} alt={d.name} fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
                </span>
                <figcaption className="p-3 font-display text-sm font-semibold">{d.name}</figcaption>
              </figure>
            ))}
          </div>
          {group.dishes.some((d) => !(SHOW_PHOTOS && d.image)) && (
            <p className="mt-4 text-sm text-ink/70">{group.dishes.filter((d) => !(SHOW_PHOTOS && d.image)).map((d) => d.name).join(" · ")}</p>
          )}
        </div>
      ))}
      {credits.length > 0 && <details className="text-xs text-ink/50">
        <summary>Photo credits (Wikimedia Commons, resized)</summary>
        <ul className="mt-2 space-y-1">
          {credits.map((d) => <li key={d.name}><a href={d.source} target="_blank" rel="noopener noreferrer">{d.name}</a>: {d.by || "Unknown"}, {d.license}</li>)}
        </ul>
      </details>}
    </section>
  );
}
