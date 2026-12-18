import { InventoryPage } from "@/components/crm/pages";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Inventory" };
export default async function Page() {
  await requireUser(["staff"]);
  return <InventoryPage admin={false} />;
}
