import { redirect } from "next/navigation";

export const metadata = { title: "Customer Login" };
export default function Login() { redirect("/crm-login"); }
