import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemCard } from "@/components/Cards";
import { Banner } from "@/components/Sections";
import SouthIndianMenu from "@/components/SouthIndianMenu";
import { Heading, pillLight, wrap } from "@/components/ui";
import { withPhoto } from "@/lib/service-photos";
import { getCatalog } from "@/lib/store";
import { wa } from "@/lib/site";

export const dynamicParams = false;

const find = async (params) => {
  const { category } = await params;
  return (await getCatalog()).categories.find((c) => c.slug === category);
};

export async function generateMetadata({ params }) {
  const c = await find(params);
  return { title: c?.title, description: c?.text };
}

export default async function Category({ params }) {
  const c = await find(params);
  if (!c) notFound();
  return (
    <>
      <p className={`${wrap} py-4 text-sm`}><Link href="/services" className="font-semibold text-brand">All services</Link> / <b>{c.title}</b></p>
      <section className={wrap}>
        <div className="relative overflow-hidden rounded-3xl text-white">
          <Image src={c.image} alt="" fill preload sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#470105]/95 to-[#470105]/25" />
          <div className="relative max-w-2xl px-6 py-16 sm:px-14">
            <p className="inline-block rounded-full border border-white/40 px-4 py-1.5 text-xs font-semibold">✦ Your celebration space</p>
            <h1 className="mt-5 font-display text-4xl font-bold sm:text-5xl">{c.title}</h1>
            <p className="my-5 text-sm">{c.text}</p>
            <a href={wa(`Enquiry about ${c.title}`)} target="_blank" rel="noopener noreferrer" className={pillLight}>Enquire on WhatsApp</a>
          </div>
        </div>
      </section>
      <section className={`${wrap} py-14`}>
        <Heading kicker="What we offer" title="Choose your services" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{(await getCatalog()).services.filter((s) => s.category === c.slug).map(withPhoto).map((s) => <ItemCard key={s.id} item={s} />)}</div>
      </section>
      {c.slug === "catering" && <SouthIndianMenu />}
      <Banner image="/images/about.jpg" label="Need more than one?" title="Combine services in one order" text="Add services, packages and extras to your cart and send them together." href="/services" link="Explore all services" />
    </>
  );
}
