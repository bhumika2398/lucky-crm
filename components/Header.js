"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useCatalog } from "./catalog-context";
import { nav, site, wa } from "@/lib/site";
import { CartLink } from "./cart";
import Icon, { Logo } from "./icons";
import { WishlistLink } from "./wishlist";

function onScroll(listener) {
  window.addEventListener("scroll", listener, { passive: true });
  return () => window.removeEventListener("scroll", listener);
}

export default function Header() {
  const { categories } = useCatalog();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 40, () => false);
  const home = path === "/";
  const clear = home && !scrolled && !open; // see-through over the home banner
  const active = (href) => (href === "/" ? home : path.startsWith(href));
  const close = () => { setOpen(false); setMega(false); document.activeElement?.blur(); };
  const link = (on) => `rounded-full px-3 py-1.5 ${on ? "bg-brand text-sky" : "hover:bg-brand hover:text-sky"}`;

  function search(e) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q").trim();
    close();
    router.push(q ? `/services?q=${encodeURIComponent(q)}` : "/services");
  }

  return (
    <header className={`${home ? "fixed inset-x-0" : "sticky"} top-0 z-40`}>
      {!home && (
        <div className="flex justify-center gap-4 bg-brand px-4 py-2 text-xs text-white sm:justify-between sm:px-8 lg:px-12">
          <span className="hidden sm:block">✦ Start your celebration with {site.name}</span>
          <span className="hidden lg:block">Make every celebration unforgettable</span>
          <Link href="/faqs">Help &amp; Support</Link>
        </div>
      )}
      <div className={`relative flex items-center gap-2 px-4 py-3 transition-colors sm:px-6 ${home ? "lg:px-12" : "m-2 rounded-2xl sm:mx-5"} ${clear ? "text-white" : "bg-white text-ink"} ${home && !clear ? "shadow-md" : ""}`}>
        <Link href="/" onClick={close} className="mr-auto xl:mr-6"><Logo light={clear} /></Link>

        <nav className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[75vh] flex-col overflow-auto bg-white p-4 text-sm font-medium text-ink shadow-xl xl:static xl:mr-auto xl:flex xl:max-h-none xl:flex-row xl:items-center xl:gap-1 xl:overflow-visible xl:bg-transparent xl:p-0 xl:text-inherit xl:shadow-none`}>
          {nav.map(([label, href]) =>
            href === "/services" ? (
              <div key={href} className="group" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)} onFocus={() => setMega(true)}>
                <span className="flex items-center gap-1">
                  <Link href={href} onClick={close} className={link(active(href))}>{label}</Link>
                  <button type="button" aria-label="Show categories" aria-expanded={mega} onClick={() => setMega(!mega)} className="px-2 py-2">⌄</button>
                </span>
                <div className={`${mega ? "block" : "hidden"} rounded-3xl bg-white text-ink xl:absolute xl:left-1/2 xl:top-full xl:w-[860px] xl:-translate-x-1/2 xl:p-6 xl:shadow-2xl`}>
                  <p className="mb-3 text-xs font-bold uppercase tracking-wide">Our categories</p>
                  <div className="grid grid-cols-2 gap-1 xl:grid-cols-3">
                    {categories.map((c) => (
                      <Link key={c.slug} href={`/services/${c.slug}`} onClick={close} className="flex items-center gap-3 rounded-xl p-1.5 text-xs hover:bg-brand/10">
                        <Image src={c.image} alt="" width={40} height={40} className="size-10 rounded-lg object-cover" />
                        {c.title}
                      </Link>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-brand px-5 py-3 text-xs font-semibold text-white">
                    <span>Planning something soon? Ask about your date.</span>
                    <Link href="/services" onClick={close} className="rounded-lg bg-white px-4 py-2 text-brand">Explore All ↗</Link>
                  </div>
                </div>
              </div>
            ) : (
              <Link key={href} href={href} onClick={close} className={`${link(active(href))} whitespace-nowrap self-start xl:self-auto`}>{label}</Link>
            ),
          )}
          <Link href="/crm-login" onClick={close} className="py-2 xl:hidden">Login / Track order</Link>
        </nav>

        <form onSubmit={search} role="search" className={`hidden items-center rounded-full border py-1 pl-4 pr-1 md:flex ${clear ? "border-white/40" : "border-ink/20"}`}>
          <input name="q" placeholder="Search services…" aria-label="Search services" className="w-36 bg-transparent text-xs outline-none placeholder:text-current placeholder:opacity-60 2xl:w-52" />
          <button aria-label="Search" className="grid size-7 place-items-center rounded-full bg-brand text-white"><Icon name="search" className="size-3.5" /></button>
        </form>
        <WishlistLink />
        <CartLink />
        <Link href="/crm-login" className={`hidden items-center gap-1.5 rounded-lg border border-brand bg-white text-brand px-4 py-2 text-xs font-medium xl:flex`}><Icon name="user" className="size-4" /> Login</Link>
        <a href={wa()} target="_blank" rel="noopener noreferrer" className={`hidden whitespace-nowrap rounded-lg border border-brand bg-brand text-sky px-4 py-2 text-xs font-medium sm:block`}>Book Now →</a>
        <button type="button" className="rounded-lg border border-brand bg-white text-brand px-3 py-2 text-xs xl:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
