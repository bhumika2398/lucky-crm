import { ArtistPage } from "@/components/crm/pages";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Artists" };
export default async function Page() {
  await requireUser(["staff"]);
  return <ArtistPage admin={false} />;
}
