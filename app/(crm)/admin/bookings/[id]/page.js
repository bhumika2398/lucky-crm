import { notFound } from "next/navigation";
import BookingManager from "@/components/crm/BookingManager";
import { all, get } from "@/lib/db";
import { trackingFor } from "@/lib/crm";
import Link from "next/link";
import { btnLine, Card, Empty } from "@/components/crm/kit";
import { artistDays, outstanding } from "@/lib/ops";

export async function generateMetadata({ params }) { const { id } = await params; return { title: (await get("SELECT ref FROM bookings WHERE id=?", Number(id)))?.ref || "Booking" }; }
export default async function Page({ params }) {
  const { id } = await params;
  const b = await get("SELECT * FROM bookings WHERE id=?", Number(id)); if (!b) notFound();
  const items = (await outstanding()).filter((o) => o.booking_id === b.id), acts = (await artistDays()).filter((d) => d.booking_id === b.id);
  return (<><BookingManager booking={b} tracking={await trackingFor(b)} payments={await all("SELECT * FROM payments WHERE booking_id=? ORDER BY id DESC", b.id)} vendors={await all("SELECT id,name,service_type FROM vendors WHERE status='active' ORDER BY name")} partners={await all("SELECT id,name FROM partners ORDER BY name")} />
    <div className="mt-6 grid gap-5 md:grid-cols-2">
      <Card title="Items issued" action={<Link href="/admin/inventory" className={btnLine}>Manage</Link>}>{items.length ? items.map((o) => <p key={o.item_id} className="text-sm">{o.qty} {o.unit} · {o.item}</p>) : <Empty>Nothing issued to this event.</Empty>}</Card>
      <Card title="Artists" action={<Link href="/admin/artists" className={btnLine}>Manage</Link>}>{acts.length ? acts.map((d) => <p key={d.id} className="text-sm">{d.date} · {d.artist} ({d.status})</p>) : <Empty>No artists booked.</Empty>}</Card>
    </div></>);
}
