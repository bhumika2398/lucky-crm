import { notFound } from "next/navigation";
import { Heading, wrap } from "@/components/ui";
import { policies, site } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(policies).map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  return { title: policies[(await params).slug]?.title };
}

export default async function Policy({ params }) {
  const policy = policies[(await params).slug];
  if (!policy) notFound();
  return (
    <section className={`${wrap} max-w-3xl py-12`}>
      <Heading as="h1" kicker="Policy" title={policy.title} />
      <div className="space-y-4">
        {policy.text.map((p) => <p key={p}>{p}</p>)}
        <p>Questions: <a href={`mailto:${site.email}`} className="font-semibold text-brand">{site.email}</a></p>
      </div>
    </section>
  );
}
