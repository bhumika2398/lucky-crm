import PartnerLeads from "@/components/crm/PartnerLeads";
import { Card, Empty, PageHead, Stat, Badge } from "@/components/crm/kit";
import { fmtDate, inr } from "@/lib/format";
import { requireUser } from "@/lib/auth";
import { all, get } from "@/lib/db";

export const metadata = { title: "Tie-up dashboard" };
export default async function Page() {
  const u = await requireUser(["partner"]);
  const p = await get("SELECT * FROM partners WHERE user_id=?", u.id);
  if (!p) return <><PageHead title="Tie-up dashboard" /><Empty>Your login is not linked to a partner profile yet. Ask the admin to use this email ({u.email}) on your partner record.</Empty></>;
  const leads = await all("SELECT ref,name,event_type,event_date,status,created_at FROM inquiries WHERE partner_id=? ORDER BY id DESC", p.id);
  const bookings = await all("SELECT ref,name,event_type,event_date,total,paid,status FROM bookings WHERE partner_id=? AND status<>'cancelled' ORDER BY id DESC", p.id);
  const earned = Math.round(bookings.reduce((s, b) => s + b.paid, 0) * p.commission_pct / 100);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return (<><PageHead title={p.name} sub="Your referrals and commission with Oneclickbylucky." />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Leads sent" value={leads.length} icon="inbox" /><Stat label="Bookings" value={bookings.length} icon="cal" /><Stat label={`Commission earned (${p.commission_pct}%)`} value={inr(earned)} icon="card" hint="On payments received" /><Stat label="Your referral code" value={p.referral_code} icon="link" /></div>
    <Card title="Share your link" className="mb-6"><p className="break-all rounded-xl bg-brand/5 p-3 text-sm font-semibold">{site}/?ref={p.referral_code}</p><p className="mt-2 text-xs text-brand/60">Anyone who enquires or books after opening this link is credited to you.</p></Card>
    <div className="grid gap-6 lg:grid-cols-2"><Card title="Submit a lead"><PartnerLeads /></Card>
      <Card title="Referrals">{leads.length + bookings.length ? <ul className="divide-y divide-brand/10 text-sm">{bookings.map((b) => <li key={b.ref} className="flex justify-between py-2"><span><b>{b.name}</b> · {b.event_type}<br /><span className="text-xs text-brand/60">Booking {b.ref} · paid {inr(b.paid)}</span></span><Badge v={b.status} /></li>)}{leads.map((l) => <li key={l.ref} className="flex justify-between py-2"><span><b>{l.name}</b> · {l.event_type || "Event"}<br /><span className="text-xs text-brand/60">Lead {l.ref} · {fmtDate(l.created_at)}</span></span><Badge v={l.status} /></li>)}</ul> : <Empty>No referrals yet.</Empty>}</Card></div></>);
}
