import { redirect } from "next/navigation";
import Shell from "@/components/crm/Shell";
import { requireUser } from "@/lib/auth";

export default async function Layout({ children }) {
  const user = await requireUser(["customer"]);
  if (user.must_change) redirect("/crm/password");
  return <Shell user={user}>{children}</Shell>;
}
