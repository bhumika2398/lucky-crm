import { redirect } from "next/navigation";
import Shell from "@/components/crm/Shell";
import { requireUser } from "@/lib/auth";

export const metadata = { title: { default: "Admin", template: "%s · Admin" } };
export default async function AdminLayout({ children }) {
  const user = await requireUser(["admin"]);
  if (user.must_change) redirect("/crm/password");
  return <Shell user={user}>{children}</Shell>;
}
