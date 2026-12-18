import { notFound } from "next/navigation";
import Detail from "@/components/Detail";
import { getCatalog } from "@/lib/store";

export const dynamicParams = false;

const find = async (params) => (await getCatalog()).findItem(`package/${(await params).slug}`);

export async function generateMetadata({ params }) {
  const item = await find(params);
  return { title: item?.name, description: item?.text };
}

export default async function PackagePage({ params }) {
  const item = await find(params);
  if (!item) notFound();
  return <Detail item={item} back="/packages" backLabel="All packages" />;
}
