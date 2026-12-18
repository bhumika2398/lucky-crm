import { notFound } from "next/navigation";
import Detail from "@/components/Detail";
import { getCatalog } from "@/lib/store";

export const dynamicParams = false;

const find = async (params) => {
  const { category, service } = await params;
  return (await getCatalog()).findItem(`${category}/${service}`);
};

export async function generateMetadata({ params }) {
  const item = await find(params);
  return { title: item?.name, description: item?.text };
}

export default async function ServicePage({ params }) {
  const item = await find(params);
  if (!item) notFound();
  return <Detail item={item} back={`/services/${item.category}`} backLabel={item.categoryTitle} />;
}
