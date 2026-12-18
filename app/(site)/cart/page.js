import { connection } from "next/server";
import CartView from "@/components/CartView";
import { Heading, wrap } from "@/components/ui";
import { razorpay } from "@/lib/razorpay";

export const metadata = { title: "Your cart" };

export default async function CartPage() {
  await connection(); // read payment settings on each visit, not at build time
  return (
    <section className={`${wrap} py-12`}>
      <Heading as="h1" kicker="Your selection" title="Cart" />
      <CartView paymentsEnabled={razorpay() !== null} />
    </section>
  );
}
