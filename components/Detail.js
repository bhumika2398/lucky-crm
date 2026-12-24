import Link from "next/link";
import { money } from "@/lib/catalog";
import { extraPhotos, hasPhotos, withPhoto } from "@/lib/service-photos";
import { getCatalog } from "@/lib/store";
import { site } from "@/lib/site";
import { AddToCart } from "./cart";
import { ItemCard } from "./Cards";
import DateEnquiry from "./DateEnquiry";
import ImageSlot from "./ImageSlot";
import { wrap } from "./ui";
import { WishlistButton } from "./wishlist";

const title = "mt-8 font-display text-xl uppercase";

// Shared layout for service and package detail pages.
export default async function Detail({ item, back, backLabel }) {
  const { addons } = await getCatalog();
  return (
    <>
      <section className={`${wrap} grid items-start gap-10 py-12 lg:grid-cols-2`}>
        <div>
          <ImageSlot src={withPhoto(item).image} alt={item.name} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] rounded-2xl" />
          {(!hasPhotos(item.id) || extraPhotos(item.id).length > 0) && <div className="mt-3 grid grid-cols-3 gap-3">
            {[1, 2, 3].filter((n) => !hasPhotos(item.id) || extraPhotos(item.id)[n - 1]).map((n) => <ImageSlot key={n} src={extraPhotos(item.id)[n - 1] ?? ""} alt={extraPhotos(item.id)[n - 1] ? `${item.name} photo ${n}` : `${n}`} sizes="(min-width: 1024px) 17vw, 33vw" className="aspect-square rounded-xl" />)}
          </div>}
        </div>
        <div>
          <Link href={back} className="text-sm font-semibold">← {backLabel}</Link>
          <p className="mt-4 text-xs uppercase tracking-wide text-ink/60">{item.categoryTitle || item.eventType}</p>
          <h1 className="font-display text-3xl uppercase sm:text-5xl">{item.name}</h1>
          <p className="my-3 text-2xl font-semibold text-brand">{money(item.price)}</p>
          <p className="mb-5 text-ink/70">{item.text}</p>
          <div className="flex items-center gap-3">
            <AddToCart id={item.id} className="flex-1" />
            <WishlistButton id={item.id} name={item.name} />
          </div>
          <h2 className={title}>Inclusions</h2>
          {item.includes
            ? <ul className="mt-2 list-disc pl-5 text-sm">{item.includes.map((x) => <li key={x}>{x}</li>)}</ul>
            : <p className="mt-2 text-sm">Confirmed in your quote, based on your requirements.</p>}
          <h2 className={title}>Exclusions and options</h2>
          <p className="mt-2 text-sm">Anything not listed in your written quote is not included. Add your preferred colour, theme or size as an option in the cart.</p>
          <h2 className={title}>Location</h2>
          <p className="mt-2 text-sm">{site.serviceArea}</p>
          <h2 className={title}>How to book</h2>
          <ol className="mt-2 list-decimal pl-5 text-sm">
            <li>Add to cart, or send your date below.</li>
            <li>We check availability and send your quote.</li>
            <li>Your booking is confirmed once we confirm it with you.</li>
          </ol>
          <p className="mt-2 text-sm">See our <Link href="/policies/terms" className="font-semibold text-brand">terms</Link> and <Link href="/policies/refund" className="font-semibold text-brand">cancellation page</Link>.</p>
          <DateEnquiry name={item.name} />
        </div>
      </section>
      <section className={`${wrap} pb-16`}>
        <h2 className="mb-5 font-display text-2xl uppercase">Add extras</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{addons.map(withPhoto).map((a) => <ItemCard key={a.id} item={a} />)}</div>
      </section>
    </>
  );
}
