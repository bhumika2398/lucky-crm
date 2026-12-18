import PaymentsView from "@/components/crm/PaymentsView";
import { PageHead } from "@/components/crm/kit";
import LiveRefresh from "@/components/crm/LiveRefresh";
import { all, get } from "@/lib/db";

export const metadata = { title: "Payments" };
export default async function Page() {
  const orders = await all(`SELECT b.id,b.ref,b.name,b.email,b.phone,b.total,b.paid,b.status,b.created_at,
    (SELECT rp_payment_id FROM payments p WHERE p.booking_id=b.id AND p.status='paid' AND rp_payment_id IS NOT NULL ORDER BY id DESC LIMIT 1) rp,
    (SELECT method FROM payments p WHERE p.booking_id=b.id AND p.status='paid' ORDER BY id DESC LIMIT 1) method
    FROM bookings b WHERE b.status<>'cancelled' ORDER BY b.id DESC`);
  const online = await get("SELECT COALESCE(SUM(amount),0) n, COUNT(*) c FROM payments WHERE status='paid' AND rp_payment_id IS NOT NULL");
  const all_ = await get("SELECT COALESCE(SUM(amount),0) n, COUNT(*) c FROM payments WHERE status='paid'");
  return (<><PageHead title="Payments" sub="Every payment received through Razorpay and offline, and whether the configured credentials still work."><LiveRefresh every={30} /></PageHead>
    <PaymentsView orders={orders} stats={{ online: online.n, onlineCount: online.c, total: all_.n, count: all_.c }} /></>);
}
