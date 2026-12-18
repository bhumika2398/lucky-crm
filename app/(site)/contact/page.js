import EnquiryForm from "@/components/EnquiryForm";
import Icon from "@/components/icons";
import { Banner } from "@/components/Sections";
import { button, card, Heading, kicker, wrap } from "@/components/ui";
import { pretty, site, wa } from "@/lib/site";

export const metadata = { title: "Contact" };

const map = `https://maps.google.com/?q=${encodeURIComponent(site.mapQuery)}`;
const boxes = [
  ["phone", "Call or WhatsApp", "Themes, pricing and availability.", site.phones.map(pretty).join(" · "), wa(), "Chat on WhatsApp"],
  ["pin", "Location", site.serviceArea, site.location, map, "View on Google Maps"],
  ["mail", "Email", "For detailed requirements and bulk or corporate events.", site.email, `mailto:${site.email}`, "Send an email"],
];

export default function Contact() {
  return (
    <>
      <section className={`${wrap} grid items-center gap-12 py-12 lg:grid-cols-[1fr_1.2fr]`}>
        <div>
          <p className="inline-block rounded-full border border-ink/20 px-4 py-1.5 text-xs font-semibold">♥ Contact us</p>
          <h1 className="mt-5 font-display text-4xl font-bold uppercase leading-tight sm:text-6xl">Let’s make your celebration <span className="text-brand">memorable</span></h1>
          <p className="mt-5 text-ink/70">Every celebration starts with a conversation. Tell {site.contacts} what you are planning.</p>
          {site.hours && <p className="mt-3 font-semibold">Contact hours: {site.hours}</p>}
        </div>
        <EnquiryForm />
      </section>

      <section className={`${wrap} grid gap-5 py-8 md:grid-cols-3`}>
        {boxes.map(([icon, title, text, value, href, label]) => (
          <div key={title} className={`${card} items-center gap-3 p-8 text-center`}>
            <span className="grid size-12 place-items-center rounded-full bg-brand text-white"><Icon name={icon} /></span>
            <h2 className="font-display text-base font-semibold uppercase">{title}</h2>
            <p className="flex-1 text-xs text-ink/60">{text}</p>
            <p className="break-all text-sm font-bold">{value}</p>
            <a href={href} target="_blank" rel="noopener noreferrer" className={`${button} w-full`}>{label} →</a>
          </div>
        ))}
      </section>

      <section className={`${wrap} py-12`}>
        <Heading kicker="Find us here" title="Based in Kothanur" />
        <div className="grid overflow-hidden rounded-3xl lg:grid-cols-[1fr_2fr]">
          <div className="bg-brand p-9 text-white">
            <p className={`${kicker} !text-white`}>Our location</p>
            <p className="mt-4">{site.location}</p>
            <a href={map} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 text-xs font-semibold text-brand">View on Google Maps →</a>
          </div>
          <iframe title="Map of Kothanur" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`} className="min-h-80 w-full border-0" />
        </div>
      </section>

      <Banner image="/images/hero.jpg" label="Ready when you are" title="Plan your celebration" text="From small gatherings to large events, start with a package and adjust it." href="/packages" link="Explore packages" />
    </>
  );
}
