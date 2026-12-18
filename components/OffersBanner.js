import Link from "next/link";
import { wrap } from "./ui";

// Live seasonal offers from the CRM. Renders nothing when no offer is active.
export default function OffersBanner({ offers }) {
  if (!offers?.length) return null;
  return (
    <section className={`${wrap} pt-10`} aria-label="Current offers">
      <div className="grid gap-4 md:grid-cols-2">
        {offers.slice(0, 2).map((o) => (
          <Link key={o.id} href="/packages" className="group relative flex min-h-40 items-end overflow-hidden rounded-2xl bg-brand p-6 text-white">
            {o.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={o.image} alt="" className="absolute inset-0 size-full object-cover opacity-35 transition group-hover:scale-105" />}
            <div className="relative">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-sky">{o.season || "Special offer"}</p>
              <h3 className="!text-white text-3xl">{o.title}</h3>
              <p className="text-sm text-white/85">{o.text}</p>
              {o.discount_code && <p className="mt-2 inline-block rounded-full border border-sky px-3 py-1 font-display text-xs uppercase tracking-widest text-sky">Use code {o.discount_code}</p>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
