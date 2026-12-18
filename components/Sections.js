import Link from "next/link";
import { getCatalog } from "@/lib/store";
import Icon from "./icons";
import ImageSlot from "./ImageSlot";
import { button, card, kicker, wrap } from "./ui";

const strip = ["Weddings & Ceremonies", "Birthdays & Kids", "Custom Themes", "Photography & Catering", "Sound & Lighting", "Based in Kothanur"];

export function Marquee() {
  return (
    <div className="overflow-hidden bg-brand py-5 text-sm font-semibold text-white">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {[0, 1, 2, 3].map((copy) => strip.map((s) => <span key={copy + s} aria-hidden={copy > 0} className="whitespace-nowrap border-r border-brand/25 px-9">✦ {s}</span>))}
      </div>
    </div>
  );
}

// Row of small icon cards. list: [icon, title, text]
export function Features({ list }) {
  return (
    <div className="bg-brand py-10">
      <div className={`${wrap} grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5`}>
        {list.map(([icon, title, text]) => (
          <div key={title} className={`${card} items-center gap-2 px-4 py-6 text-center`}>
            <span className="grid size-11 place-items-center rounded-full bg-brand text-white"><Icon name={icon} /></span>
            <h3 className="font-display text-sm font-semibold uppercase">{title}</h3>
            <p className="text-xs text-ink/60">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Wide image + text strip.
export function Banner({ image, label, title, text, href, link }) {
  return (
    <section className={`${wrap} py-14`}>
      <div className={`${card} md:grid md:grid-cols-2`}>
        <ImageSlot src={image} alt="" sizes="(min-width: 768px) 50vw, 100vw" className="min-h-64" />
        <div className="self-center p-8 lg:p-12">
          <p className={kicker}>{label}</p>
          <h2 className="mt-3 font-display text-5xl leading-none font-bold uppercase sm:text-7xl">{title}</h2>
          <p className="my-4 text-sm text-ink/70">{text}</p>
          <Link href={href} className={button}>{link} →</Link>
        </div>
      </div>
    </section>
  );
}

export async function Testimonials() {
  const { testimonials } = await getCatalog();
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {testimonials.map((t) => (
        <figure key={t.name + t.text} className={card}>
          {t.image && <ImageSlot src={t.image} alt={`${t.eventType} event`} />}
          <div className="p-5">
            <p className="text-brand" aria-label={`${t.rating} out of 5`}>{"★".repeat(t.rating)}</p>
            <blockquote className="my-3 text-sm">{t.text}</blockquote>
            <figcaption className="pt-3 text-sm font-semibold">{t.name} · {t.eventType}</figcaption>
          </div>
        </figure>
      ))}
    </div>
  );
}
