import { redirect } from "next/navigation";
import Shell from "@/components/crm/Shell";
import { requireUser } from "@/lib/auth";

export const metadata = { title: { default: "Staff", template: "%s · Staff" } };
export default async function Layout({ children }) {
  const user = await requireUser(["staff"]);
  if (user.must_change) redirect("/crm/password");
  return <Shell user={user}>{children}</Shell>;
}
