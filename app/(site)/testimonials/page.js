import { Testimonials } from "@/components/Sections";
import { button, Heading, wrap } from "@/components/ui";
import { getCatalog } from "@/lib/store";
import { wa } from "@/lib/site";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  const { testimonials } = await getCatalog();
  return (
    <section className={`${wrap} py-12`}>
      <Heading as="h1" kicker="Testimonials" title="What customers say" />
      {testimonials.length ? <Testimonials /> : (
        <div className="text-center">
          <p className="mb-5 text-ink/70">No reviews are published yet. Celebrated with us? We would love to hear from you.</p>
          <a href={wa("I'd like to share feedback about my event: ")} target="_blank" rel="noopener noreferrer" className={button}>Share your feedback</a>
        </div>
      )}
    </section>
  );
}
