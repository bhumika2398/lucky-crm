import { redirect } from "next/navigation";
import { LoginForm } from "@/components/crm/AuthForms";
import { currentUser, HOME } from "@/lib/auth";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }) {
  const { as } = await searchParams;
  const u = await currentUser();
  if (u) redirect(u.must_change ? "/crm/password" : HOME[u.role]);
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-brand p-12 text-sky lg:flex">
        <span className="font-display text-2xl font-semibold uppercase tracking-widest">Oneclickbylucky</span>
        <div><p className="script text-6xl leading-none">Every celebration,</p><p className="font-display text-6xl font-semibold uppercase leading-none">one click away.</p><p className="mt-6 max-w-md text-white/70">Manage inquiries, bookings, payments, vendors and partners in one place.</p></div>
        <span className="text-xs uppercase tracking-widest text-white/50">Kothanur, Bengaluru</span>
      </div>
      <div className="grid place-items-center p-6"><div className="w-full max-w-sm"><h1 className="mb-1 text-5xl leading-none">Welcome</h1><p className="mb-6 text-sm text-brand/60">Sign in to your dashboard.</p><LoginForm key={as} initial={as} demo={process.env.NODE_ENV !== "production" && process.env.DEMO_DATA !== "off"} /></div></div>
    </div>
  );
}
