import Image from "next/image";
import Link from "next/link";
import ImageSlot from "@/components/ImageSlot";
import { Features } from "@/components/Sections";
import { card, Heading, kicker, wrap } from "@/components/ui";
import { getCatalog } from "@/lib/store";
import { pretty, site } from "@/lib/site";

export const metadata = { title: "About Us" };

const steps = [
  ["Share your occasion", "Tell us the event, date, venue and idea."],
  ["Pick your services", "Add services, packages and extras to your cart."],
  ["Get your quote", "We check availability and confirm the price."],
  ["Celebrate", "We coordinate the setup for your day."],
];

export default async function About() {
  const { categories } = await getCatalog();
  return (
    <>
      <section className={`${wrap} pt-6`}>
        <div className="relative overflow-hidden rounded-[28px] px-5 py-24 text-center text-white">
          <Image src="/images/package-4.jpg" alt="" fill preload sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-[#470105]/75" />
          <div className="relative">
            <p className="inline-block rounded-full border border-white/40 px-4 py-1.5 text-xs font-semibold">♥ Our story</p>
            <h1 className="mt-5 font-display text-4xl font-bold uppercase sm:text-6xl">About <span className="text-white">{site.name}</span></h1>
            <p className="mt-2 font-display text-lg">Celebrations, planned with you</p>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-12 py-14 lg:grid-cols-2`}>
        <div>
          <p className={kicker}>Who we are</p>
          <h2 className="mt-3 font-display text-5xl leading-none font-bold uppercase sm:text-7xl">Event organisation <span className="text-brand">in Kothanur</span></h2>
          <p className="mt-5 text-ink/70">{site.name} is an event organisation business based in Kothanur, with {site.contacts} as your points of contact.</p>
          <p className="mt-3 text-ink/70">From weddings and family ceremonies to birthdays, corporate events and festivals, we bring décor, photography, food, sound and venue support together in one place.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((c) => <Link key={c.slug} href={`/services/${c.slug}`} className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold hover:border-brand hover:text-brand">{c.title}</Link>)}
          </div>
        </div>
        <ImageSlot src="/images/about.jpg" alt="A styled event table" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] rounded-3xl shadow-2xl" />
      </section>

      <Features list={[["spark", "Custom themes", "Planned around you"], ["check", "One place", "Combine services"], ["calendar", "Date check", "Confirmed first"], ["chat", "Easy contact", "Call or WhatsApp"], ["pin", "Local", "Based in Kothanur"]]} />

      <section className={`${wrap} py-14`}>
        <Heading kicker="How booking works" title="How it works" />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], i) => (
            <li key={title} className={`${card} gap-2 p-6`}>
              <span className="font-display text-3xl font-semibold text-brand/60">0{i + 1}</span>
              <h3 className="font-display text-sm font-semibold uppercase">{title}</h3>
              <p className="text-sm text-ink/60">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${wrap} pb-14`}>
        <Heading kicker="Behind the scenes" title="Our team at work" />
        <div className="grid gap-4 sm:grid-cols-3">
          {["team photo", "setup in progress", "finished event"].map((x) => <ImageSlot key={x} src="" alt={x} className="aspect-[4/3] rounded-2xl" />)}
        </div>
        <div className="mx-auto mt-12 max-w-4xl rounded-[28px] bg-brand px-6 py-14 text-center text-white">
          <h2 className="font-display text-3xl font-semibold uppercase sm:text-4xl">Planning something? Talk to us.</h2>
          <p className="mt-6 font-display text-2xl">{site.contacts}</p>
          <p className="mt-2">{site.phones.map(pretty).join(" · ")}</p>
          <Link href="/contact" className="mt-7 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-brand">Contact us →</Link>
        </div>
      </section>
    </>
  );
}
