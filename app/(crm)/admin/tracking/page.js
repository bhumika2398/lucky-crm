import TrackingBoard from "@/components/crm/TrackingBoard";
import { PageHead } from "@/components/crm/kit";
import LiveRefresh from "@/components/crm/LiveRefresh";
import { all } from "@/lib/db";

export const metadata = { title: "Live tracking" };
export default async function Page() {
  const rows = await all("SELECT b.id,b.ref,b.name,b.event_type,b.event_date,b.venue,b.stage,b.status,b.total,b.paid,v.name vendor, (SELECT title||'|'||created_at FROM timeline t WHERE t.booking_id=b.id ORDER BY t.id DESC LIMIT 1) last FROM bookings b LEFT JOIN vendors v ON v.id=b.vendor_id WHERE b.status IN ('pending','confirmed','completed') ORDER BY b.event_date");
  return (<><PageHead title="Live order tracking" sub="Move an order forward and the customer's tracking page, notifications and vendor update instantly."><LiveRefresh every={15} /></PageHead><TrackingBoard rows={rows} /></>);
}
