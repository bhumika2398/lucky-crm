import Image from "next/image";
import { Suspense } from "react";
import Browser from "@/components/Browser";
import { wrap } from "@/components/ui";
import { withPhoto } from "@/lib/service-photos";
import { getCatalog } from "@/lib/store";

export const metadata = { title: "Services" };

export default async function Services() {
  const { categories, services } = await getCatalog();
  return (
    <>
      <section className="relative text-white">
        <Image src="/images/service-decor.jpg" alt="" fill preload sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#470105]/90 to-[#470105]/35" />
        <div className={`${wrap} relative py-24`}>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em]">Curated celebration services</p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase sm:text-6xl">Explore <span className="text-white">services</span></h1>
          <p className="mt-3 max-w-lg text-white/85">Search, add to your cart and ask us about your date.</p>
        </div>
      </section>
      <section className={`${wrap} py-12`}>
        <Suspense>
          <Browser items={services.map(withPhoto)} groups={categories.map((c) => [c.slug, c.title])} groupKey="category" groupLabel="Category" />
        </Suspense>
      </section>
    </>
  );
}
