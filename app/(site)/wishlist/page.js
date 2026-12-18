import { Heading, wrap } from "@/components/ui";
import WishlistView from "@/components/WishlistView";

export const metadata = { title: "Your wishlist" };

export default function WishlistPage() {
  return (
    <section className={`${wrap} py-12`}>
      <Heading as="h1" kicker="Saved for later" title="Wishlist" />
      <WishlistView />
    </section>
  );
}
