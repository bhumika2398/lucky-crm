import InquiryBoard from "@/components/crm/InquiryBoard";
import { PageHead } from "@/components/crm/kit";
import { all } from "@/lib/db";

export const metadata = { title: "Inquiries" };
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  return (<><PageHead title="Inquiries" sub="Every website form, WhatsApp-bound lead and partner referral lands here." /><InquiryBoard openNew={!!sp.new} initial={await all("SELECT i.*, p.name partner FROM inquiries i LEFT JOIN partners p ON p.id=i.partner_id ORDER BY i.id DESC")} /></>);
}
