import Faqs from "@/components/Faqs";
import { Heading, wrap } from "@/components/ui";

export const metadata = { title: "FAQs" };

export default function FaqPage() {
  return (
    <section className={`${wrap} py-12`}>
      <Heading as="h1" kicker="FAQs" title="Frequently asked" accent="questions" />
      <Faqs />
    </section>
  );
}
