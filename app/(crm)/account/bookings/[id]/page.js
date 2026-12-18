import { notFound } from "next/navigation";
import PayButton from "@/components/crm/PayButton";
import { PageHead } from "@/components/crm/kit";
import { TrackView } from "@/components/crm/Tracker";
import { requireUser } from "@/lib/auth";
import { get } from "@/lib/db";
import { trackingFor } from "@/lib/crm";

export const metadata = { title: "Track booking" };
export default async function Page({ params }) {
  const u = await requireUser(["customer"]);
  const { id } = await params;
  const b = await get("SELECT * FROM bookings WHERE id=? AND (user_id=? OR (email<>'' AND email=?))", Number(id), u.id, u.email); if (!b) notFound();
  return (<><PageHead title="Track your booking" sub="Updates appear here live as our team works on your event." />
    <TrackView initial={await trackingFor(b)} query={`ref=${b.ref}`} />
    {b.total != null && b.total > b.paid && b.status !== "cancelled" && <div className="mt-6"><PayButton bookingId={b.id} balance={b.total - b.paid} first={b.paid === 0} user={{ name: u.name, email: u.email, phone: u.phone }} /></div>}</>);
}
