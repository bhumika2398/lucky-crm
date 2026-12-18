import PackageGrid from "@/components/PackageGrid";
import { Banner, Features } from "@/components/Sections";
import { Heading, wrap } from "@/components/ui";

export const metadata = { title: "Packages" };

export default function Packages() {
  return (
    <>
      <section className={`${wrap} py-12`}>
        <Heading as="h1" kicker="Curated celebration packages" title="Celebrations, curated for" accent="your day" text="Final inclusions, capacity, price and availability are confirmed in your quote." />
        <PackageGrid />
      </section>
      <Features list={[["spark", "Your theme", "Styled around your idea"], ["calendar", "Date check", "Confirmed before booking"], ["check", "Written quote", "Know what is included"], ["pin", "Local team", "Based in Kothanur"], ["chat", "Easy contact", "Call or WhatsApp"]]} />
      <Banner image="/images/package-6.jpg" label="Made to order" title="Can't find the right fit?" text="Every celebration is different. We can put together a package around your theme and budget." href="/contact" link="Let's plan together" />
    </>
  );
}
