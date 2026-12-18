import { notFound } from "next/navigation";
import ResourceManager from "@/components/crm/ResourceManager";
import { PageHead } from "@/components/crm/kit";
import { all } from "@/lib/db";
import { list } from "@/lib/crud";
import { resources } from "@/lib/resources";
import { ready } from "@/lib/store";

const SUB = { categories: "Groups shown across the website menu and Services page.", services: "Individual services inside each category.", packages: "Basic, Premium and Luxury packages per event type.", addons: "Extras customers can add to any order.", activities: "Games, live counters and entertainment to add to events.", gallery: "Photos shown on the Gallery page and home page.", discounts: "Coupon codes customers can enter at checkout.", offers: "Seasonal campaigns shown on the website.", vendors: "Suppliers you assign to bookings. Matching email = vendor login.", partners: "Referral and tie-up partners. Matching email = partner login.", testimonials: "Customer reviews on the website.", faqs: "Questions shown on the FAQs page." };
export async function generateMetadata({ params }) { const { res } = await params; return { title: resources[res]?.plural }; }
export default async function Page({ params, searchParams }) {
  const { res } = await params; const sp = await searchParams;
  const cfg = resources[res]; if (!cfg) notFound();
  await ready();
  const refs = {};
  for (const f of cfg.fields) if (f.t === "ref") refs[f.ref] = await all(`SELECT id,${f.val},${f.show} FROM ${resources[f.ref].table} ORDER BY ${f.show}`);
  const counts = res === "categories" ? Object.fromEntries((await all("SELECT category,COUNT(*) n FROM services GROUP BY category")).map((x) => [x.category, x.n])) : {};
  return (<><PageHead title={cfg.plural} sub={SUB[res]} /><ResourceManager key={`${res}${sp.add || ""}${sp.q || ""}`} cfg={{ ...cfg, key: res }} initial={await list(res)} refs={refs} initialQ={sp.q || ""} addDefaults={sp.add ? { category: sp.add } : null} counts={counts} /></>);
}
