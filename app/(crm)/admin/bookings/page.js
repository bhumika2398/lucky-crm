import BookingsView from "@/components/crm/BookingsView";
import { PageHead } from "@/components/crm/kit";
import LiveRefresh from "@/components/crm/LiveRefresh";
import { all } from "@/lib/db";
import { getCatalogData } from "@/lib/store";

export const metadata = { title: "Bookings" };
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const rows = await all("SELECT b.*, v.name vendor FROM bookings b LEFT JOIN vendors v ON v.id=b.vendor_id ORDER BY b.id DESC");
  const c = await getCatalogData();
  const items = [...c.packages, ...c.services, ...c.addons, ...c.activities].map((i) => ({ id: i.id, name: i.name, kind: i.kind, price: i.price }));
  return (<><PageHead title="Bookings" sub="Orders from the website cart plus ones you create here."><LiveRefresh every={30} /></PageHead><BookingsView rows={rows} items={items} openNew={!!sp.new} /></>);
}
