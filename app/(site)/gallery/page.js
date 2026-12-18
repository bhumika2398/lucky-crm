import GalleryGrid from "@/components/GalleryGrid";
import { Heading, wrap } from "@/components/ui";

export const metadata = { title: "Gallery" };

export default function Gallery() {
  return (
    <section className={`${wrap} py-12`}>
      <Heading as="h1" kicker="Inspiration" title="Gallery" text="Sample images for ideas. Photos of our own events are coming soon." />
      <GalleryGrid />
    </section>
  );
}
