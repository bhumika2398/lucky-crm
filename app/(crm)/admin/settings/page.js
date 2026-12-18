import Settings from "@/components/crm/Settings";
import { Card, PageHead } from "@/components/crm/kit";
import { setting } from "@/lib/db";

export const metadata = { title: "Settings" };
export default async function Page() {
  return (<><PageHead title="Settings" sub="Checkout rules and integrations. To change your password, use the profile menu at the top right." />
    <div className="max-w-xl"><Card title="Payments & checkout"><Settings advance={await setting("advance_percent", "30")} razorpay={process.env.PAYMENTS_ENABLED === "true" && !!process.env.RAZORPAY_KEY_ID} webhook={!!process.env.RAZORPAY_WEBHOOK_SECRET} /></Card></div></>);
}
