import Link from "next/link";
import CategoryCarousel from "@/components/CategoryCarousel";
import { OverlayCard, PackageCard } from "@/components/Cards";
import Faqs from "@/components/Faqs";
import Hero from "@/components/Hero";
import ImageSlot from "@/components/ImageSlot";
import { Marquee, Testimonials } from "@/components/Sections";
import ServiceCarousel from "@/components/ServiceCarousel";
import { button, Heading, pillLight, SectionHead, wrap } from "@/components/ui";
import OffersBanner from "@/components/OffersBanner";
import { getCatalog } from "@/lib/store";
import { withHomePhoto } from "@/lib/home-popular";

const section = `${wrap} py-14`;

export default async function Home() {
  const { addons, categories, packages, popular, services, gallery, testimonials, offers } = await getCatalog();
  return (
    <>
      <Hero />
      <Marquee />
      <OffersBanner offers={offers} />
      <OffersBanner offers={offers} />

      <section className={section}>
        <SectionHead kicker="Made for your moments" title="Explore our" accent="Categories" href="/services" link="View all categories" />
        <CategoryCarousel categories={categories.filter((c) => c.slug !== "handcrafted-decor")} />
      </section>

      <div className="bg-[linear-gradient(rgb(71_1_5/0.72),rgb(71_1_5/0.72)),url(/images/new/flowers.jpg)] bg-cover bg-center">
      <section className={section}>
        {/* The maroon overlay keeps the heading readable on the flowers. */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4 text-white">
          <div>
            <p className="script text-5xl leading-none sm:text-6xl">Popular Services</p>
            <h2 className="text-5xl leading-none sm:text-7xl">Our most asked for celebrations.</h2>
            <p className="mt-2 text-white/85">Share your date and venue, and we will confirm availability.</p>
          </div>
          <Link href="/services" className={`${button} !rounded-full !border-sky !bg-sky !px-8 !py-4 !text-ink`}>View all services ↗</Link>
        </div>
        <ServiceCarousel items={popular.slice(0, 4).map(withHomePhoto)} />
      </section>
      </div>

      <div className="bg-white">
      <section className={section}>
        <SectionHead kicker="Curated celebration bundles" title="Popular" accent="Packages" href="/packages" link="View all packages" />
        <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-5 lg:grid-cols-4">
          {[
            ["wedding-basic", "bg-brand text-white [&_small]:text-sky"],
            ["birthday-premium", "bg-white text-brand ring-1 ring-inset ring-sky [&_small]:text-sky-deep"],
            ["family-basic", "bg-brand text-white [&_small]:text-sky"],
            ["corporate-premium", "bg-white text-brand ring-1 ring-inset ring-sky [&_small]:text-sky-deep"],
          ].map(([slug, tone]) => <PackageCard key={slug} item={packages.find((x) => x.slug === slug) || packages[0]} tone={tone} />)}
        </div>
      </section>
      </div>

      <div className="bg-brand text-white">
      <section className={`${section} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}>
        <ImageSlot src="/images/new/drape-table.jpg" alt="A styled event table" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-square" />
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs uppercase tracking-[0.25em] before:size-1.5 before:rounded-full before:bg-white">About us</p>
          <p className="script mt-5 text-5xl leading-none sm:text-6xl">Beautiful Celebrations</p>
          <h2 className="text-balance text-5xl leading-none sm:text-7xl">Planned together with you.</h2>
          <p className="mt-6 leading-relaxed text-white/85">Oneclickbylucky is an event organisation business in Kothanur. Tell us the occasion and we put together the services you need.</p>
          <dl className="mt-9 flex flex-wrap gap-x-14 gap-y-6">
            {[[categories.length, "Service categories"], [services.length, "Services to choose from"], ["Kothanur", "Where we are based"]].map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="mt-1 text-xs uppercase text-white/70">{label}</dt>
                <dd className="text-3xl font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/about" className={pillLight}>More about us ↗</Link>
            <Link href="/contact" className={pillLight}>Get in touch ↗</Link>
          </div>
        </div>
      </section>
      </div>

      <div className="bg-brand">
      <section className={section}>
        <SectionHead light kicker="Entertainment & extras" title="Top" accent="Add-ons" href="/add-ons" link="View all add-ons" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{addons.map((a) => <OverlayCard key={a.id} href="/add-ons" image={a.image} title={a.name} square />)}
          <OverlayCard href="/services/birthdays" image="/images/new/balloons.jpg" title="Kids’ activities" square />
        </div>
      </section>
      </div>

      <section className={section}>
        <SectionHead kicker="Inspiration (sample images)" title="Celebration" accent="Gallery" href="/gallery" link="View gallery" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {gallery.slice(0, 6).map((_, i) => (
            <figure key={i}>
              <ImageSlot src={gallery[i].src} alt={gallery[i].alt} sizes="(min-width: 1024px) 16vw, 50vw" className="aspect-[4/5] rounded-2xl" />
              <figcaption className="mt-2 text-center text-sm font-semibold">{gallery[i].category}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className={section}>
          <Heading kicker="Customer reviews" title="What our hosts say" />
          <Testimonials />
        </section>
      )}

      <div>
      <section className={section}>
        <Heading kicker="FAQs" title="Frequently asked" accent="Questions" text="Booking, locations, payment and changes." />
        <Faqs />
      </section>
      </div>
    </>
  );
}
