"use client";
import Link from "next/link";
import { useStoredList } from "./cart";
import Icon from "./icons";

export function useWishlist() {
  const [ids, write] = useStoredList("ocbl_wishlist");
  return {
    ids,
    toggle: (id) => write(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]),
  };
}

export function WishlistButton({ id, name, className = "" }) {
  const { ids, toggle } = useWishlist();
  const saved = ids.includes(id);
  return (
    <button type="button" aria-pressed={saved} aria-label={`Save ${name} to wishlist`} title={saved ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggle(id)} className={`grid size-10 shrink-0 place-items-center rounded-full border border-brand/20 bg-white text-brand shadow-md transition hover:scale-110 ${className}`}>
      <Icon name="heart" className={`size-5 ${saved ? "fill-current" : ""}`} />
    </button>
  );
}

export function WishlistLink() {
  const count = useWishlist().ids.length;
  return (
    <Link href="/wishlist" aria-label={`Wishlist, ${count} items`} className="relative grid size-10 place-items-center rounded-full hover:bg-ink/10">
      <Icon name="heart" />
      {count > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-brand px-1 text-center text-[11px] font-bold leading-5 text-white">{count}</span>}
    </Link>
  );
}
