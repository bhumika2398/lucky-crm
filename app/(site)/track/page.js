import TrackLookup from "@/components/crm/TrackLookup";
import { Heading, wrap } from "@/components/ui";

export const metadata = { title: "Track your booking" };
export default function Page() {
  return (<section className={`${wrap} max-w-4xl py-16`}><Heading as="h1" kicker="Live tracking" title="Where is my event?" text="Enter your booking reference and the phone number you booked with." /><TrackLookup /></section>);
}
