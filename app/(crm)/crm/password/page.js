import Shell from "@/components/crm/Shell";
import { PasswordForm } from "@/components/crm/AuthForms";
import { Card, PageHead } from "@/components/crm/kit";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Change password" };
export default async function Page() {
  const user = await requireUser();
  return (
    <Shell user={user}>
      <PageHead title="Change password" sub={user.must_change ? "For security, please set a new password before continuing." : "Choose a strong password you don't use anywhere else."} />
      <Card><PasswordForm forced={!!user.must_change} /></Card>
    </Shell>
  );
}
