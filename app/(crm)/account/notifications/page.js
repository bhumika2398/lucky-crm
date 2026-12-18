import NotificationCenter from "@/components/crm/NotificationCenter";
import { PageHead } from "@/components/crm/kit";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";

export const metadata = { title: "Notifications" };
export default async function Page() {
  const u = await requireUser(["customer"]);
  return (<><PageHead title="Notifications" sub="Reminders and updates for you." /><NotificationCenter notifs={await all("SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 100", u.id)} /></>);
}
