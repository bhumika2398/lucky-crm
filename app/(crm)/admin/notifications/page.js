import NotificationCenter from "@/components/crm/NotificationCenter";
import { PageHead } from "@/components/crm/kit";
import LiveRefresh from "@/components/crm/LiveRefresh";
import { all } from "@/lib/db";

export const metadata = { title: "Notifications & reminders" };
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  return (<><PageHead title="Notifications & reminders" sub="Live alerts, scheduled reminders that fire at the time you set, and announcements to your team, vendors, partners and customers."><LiveRefresh every={20} /></PageHead>
    <NotificationCenter staff openNew={!!sp.new} notifs={await all("SELECT * FROM notifications WHERE audience='admin' ORDER BY id DESC LIMIT 200")} reminders={await all("SELECT * FROM reminders ORDER BY status='sent', due_at LIMIT 100")} bookings={await all("SELECT id,ref,name FROM bookings ORDER BY id DESC LIMIT 100")} /></>);
}
