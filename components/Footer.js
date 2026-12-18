import Link from "next/link";
import { getCatalog } from "@/lib/store";
import { nav, policies, pretty, site, wa } from "@/lib/site";
import Icon, { Logo } from "./icons";
import { pillGhost, pillLight, wrap } from "./ui";

const column = "flex flex-col items-start gap-2";
const head = "mb-2 font-display text-sm font-semibold uppercase tracking-wide";

// The closing call to action and footer, shown on every page.
export default async function Footer() {
  const { categories } = await getCatalog();
  return (
    <footer className="mt-auto bg-brand text-white">
      <div className="border-b border-sky/40 px-4 py-16 text-center">
        <h2 className="font-display text-5xl font-semibold leading-none sm:text-7xl">Let’s Make Your Next Event <span>Extraordinary</span></h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/80">Share your idea, date and venue, and we will plan it with you.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className={pillLight}>Plan Your Event</Link>
          <a href={wa()} target="_blank" rel="noopener noreferrer" className={pillGhost}>WhatsApp Enquiry</a>
        </div>
      </div>

      <div className={`${wrap} grid gap-10 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4`}>
        <div className={column}>
          <Logo light />
          <p className="mt-2 text-white/80">Event organisation, décor and celebrations from {site.location}.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={wa()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-9 place-items-center rounded-lg border border-white/30"><Icon name="chat" className="size-4" /></a>
            <a href={`mailto:${site.email}`} aria-label="Email" className="grid size-9 place-items-center rounded-lg border border-white/30"><Icon name="mail" className="size-4" /></a>
            {site.socials.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="grid h-9 place-items-center rounded-lg border border-white/30 px-3">{label}</a>)}
          </div>
        </div>
        <div className={column}>
          <p className={head}>Company</p>
          {[...nav, ["Add-ons", "/add-ons"], ["FAQs", "/faqs"], ["Testimonials", "/testimonials"]].map(([label, href]) => <Link key={href} href={href} className="text-white/85">{label}</Link>)}
        </div>
        <div className={column}>
          <p className={head}>Services</p>
          {categories.map((c) => <Link key={c.slug} href={`/services/${c.slug}`} className="text-white/85">{c.title}</Link>)}
        </div>
        <div className={column}>
          <p className={head}>Contact</p>
          <p>{site.contacts}</p>
          {site.phones.map((n) => <a key={n} href={`tel:+91${n}`} className="flex gap-2"><Icon name="phone" className="size-4" />{pretty(n)}</a>)}
          {site.whatsapps.map((n) => <a key={n} href={wa(undefined, n)} target="_blank" rel="noopener noreferrer" className="flex gap-2"><Icon name="chat" className="size-4" />WhatsApp {pretty(n)}</a>)}
          <a href={`mailto:${site.email}`} className="flex gap-2 break-all"><Icon name="mail" className="size-4" />{site.email}</a>
          <p className="flex gap-2"><Icon name="pin" className="size-4" />{site.location}</p>
          <iframe title="Map" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`} className="h-32 w-full rounded-xl border-0" />
        </div>
      </div>

      <div className={`${wrap} flex flex-wrap justify-between gap-3 py-5 text-xs text-white/75`}>
        <span>© {site.name}. All rights reserved.</span>
        <span className="flex flex-wrap gap-4">{Object.entries(policies).map(([slug, p]) => <Link key={slug} href={`/policies/${slug}`}>{p.title}</Link>)}</span>
      </div>
    </footer>
  );
}
