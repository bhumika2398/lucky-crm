import UsersView from "@/components/crm/UsersView";
import { PageHead } from "@/components/crm/kit";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";

export const metadata = { title: "Users" };
export default async function Page({ searchParams }) {
  const me = await requireUser(["admin"]); const sp = await searchParams;
  return (<><PageHead title="Users" sub="Everyone who can sign in: customers, admins, staff, vendors and tie-up partners." /><UsersView me={me.id} key={`${sp.role || ""}${sp.new || ""}`} initialRole={sp.role} openNew={!!sp.new} users={await all("SELECT id,name,email,phone,role,active,created_at,(SELECT COUNT(*) FROM bookings b WHERE b.user_id=users.id) bookings FROM users ORDER BY id DESC")} /></>);
}
