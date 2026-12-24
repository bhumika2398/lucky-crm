import { ItemCard } from "@/components/Cards";
import { Heading, wrap } from "@/components/ui";
import { withPhoto } from "@/lib/service-photos";
import { getCatalog } from "@/lib/store";

export const metadata = { title: "Add-ons" };

export default async function AddOns() {
  const { addons, activities } = await getCatalog();
  return (
    <section className={`${wrap} py-12`}>
      <Heading as="h1" kicker="Extras" title="Add-ons" text="Add these to any package or service in your cart." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[...addons, ...activities].map(withPhoto).map((a) => <ItemCard key={a.id} item={a} />)}</div>
    </section>
  );
}
