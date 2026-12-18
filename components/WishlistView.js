"use client";
import Link from "next/link";
import { useCatalog } from "./catalog-context";
import { ItemCard } from "./Cards";
import { button } from "./ui";
import { useWishlist } from "./wishlist";

export default function WishlistView() {
  const { findItem } = useCatalog();
  const { ids } = useWishlist();
  const items = ids.map(findItem).filter(Boolean);

  if (!items.length) {
    return (
      <div className="text-center">
        <p className="mb-5 text-ink/60">Nothing saved yet. Tap the heart on a service or package to keep it here.</p>
        <Link href="/services" className={button}>Explore services</Link>
      </div>
    );
  }
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map((item) => <ItemCard key={item.id} item={item} />)}</div>;
}
