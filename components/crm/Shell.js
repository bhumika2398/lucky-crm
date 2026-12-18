"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { PasswordForm } from "./AuthForms";
import { api, Avatar, btnLine, Icon, Modal } from "./kit";
import { fmtDate } from "@/lib/format";

export const NAV = {
  admin: [
    ["Overview", [["Dashboard", "/admin", "chart"], ["Live tracking", "/admin/tracking", "pin"], ["Inquiries", "/admin/inquiries", "inbox"], ["Bookings", "/admin/bookings", "cal"], ["Payments", "/admin/payments", "card"]]],
    ["Operations", [["Inventory", "/admin/inventory", "box"], ["Artists", "/admin/artists", "star"]]],
    ["Catalogue", [["Categories", "/admin/categories", "grid"], ["Services", "/admin/services", "spark"], ["Packages", "/admin/packages", "box"], ["Add-ons", "/admin/addons", "plus"], ["Activities", "/admin/activities", "smile"], ["Gallery", "/admin/gallery", "image"]]],
    ["Marketing", [["Discounts", "/admin/discounts", "tag"], ["Seasonal offers", "/admin/offers", "gift"], ["Testimonials", "/admin/testimonials", "star"], ["FAQs", "/admin/faqs", "help"]]],
    ["People", [["Users", "/admin/users", "users"], ["Tie-up partners", "/admin/partners", "link"]]],
    ["System", [["Notifications", "/admin/notifications", "bell"], ["Settings", "/admin/settings", "gear"]]],
  ],
  staff: [["Staff", [["Today", "/staff", "cal"], ["Inventory", "/staff/inventory", "box"], ["Artist schedule", "/staff/artists", "star"], ["Notifications", "/staff/notifications", "bell"]]]],
  vendor: [["Vendor", [["My jobs", "/vendor", "truck"], ["Notifications", "/vendor/notifications", "bell"]]]],
  partner: [["Tie-up partner", [["Overview", "/partner", "link"], ["Notifications", "/partner/notifications", "bell"]]]],
  customer: [["My account", [["My bookings", "/account", "cal"], ["Track an order", "/track", "pin"], ["Notifications", "/account/notifications", "bell"]]]],
};

const KIND_ICON = { inquiry: "inbox", booking: "cal", payment: "card", reminder: "clock", tracking: "pin", job: "truck", announcement: "bell", info: "spark" };

function Bell({ role }) {
  const [d, setD] = useState({ unread: 0, list: [] }); const [open, setOpen] = useState(false); const [toast, setToast] = useState(null);
  const last = useRef(null); const router = useRouter();
  const load = useCallback(() => fetch("/api/crm", { cache: "no-store" }).then((r) => r.ok && r.json()).then((x) => {
    if (!x) return;
    const top = x.list.find((n) => !n.read);
    if (last.current !== null && top && top.id > last.current) { setToast(top); setTimeout(() => setToast(null), 6000); router.refresh(); } // live: new alert pops up and the page data refreshes
    last.current = Math.max(last.current ?? 0, ...x.list.map((n) => n.id), 0);
    setD(x);
  }).catch(() => {}), [router]);
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [load]);
  async function go(n) { await api("/api/crm", { action: "notif.read", id: n.id }); setOpen(false); setToast(null); load(); if (n.link) router.push(n.link); }
  const all = role === "admin" ? "/admin/notifications" : `/${role === "customer" ? "account" : role}/notifications`;
  return (
    <div className="relative">
      <button onClick={() => { setOpen(!open); load(); }} aria-label={`Notifications, ${d.unread} unread`} className="glass relative rounded-2xl p-2.5 hover:bg-white"><Icon n="bell" />{d.unread > 0 && <span className="absolute -right-1 -top-1 grid min-w-5 animate-pulse place-items-center rounded-full bg-[#be3455] px-1 text-[11px] font-bold text-white">{d.unread > 9 ? "9+" : d.unread}</span>}</button>
      {open && (<>
        <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
        <div className="glass-strong absolute right-0 z-40 mt-2 w-[min(92vw,400px)] overflow-hidden rounded-3xl shadow-2xl">
          <div className="flex items-center justify-between border-b border-brand/10 px-4 py-3"><b className="font-display text-sm uppercase tracking-widest">Notifications</b><button className="text-xs font-semibold underline" onClick={async () => { await api("/api/crm", { action: "notif.readAll" }); load(); }}>Mark all read</button></div>
          <ul className="max-h-96 overflow-auto">{d.list.length ? d.list.slice(0, 12).map((n) => (
            <li key={n.id}><button onClick={() => go(n)} className={`flex w-full gap-3 border-b border-brand/5 px-4 py-3 text-left hover:bg-sky/20 ${n.read ? "opacity-60" : "bg-sky/10"}`}><span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-brand text-sky"><Icon n={KIND_ICON[n.kind] || "bell"} className="size-4" /></span><span className="min-w-0"><span className="block text-sm font-semibold">{n.title}</span>{n.body && <span className="block truncate text-xs text-brand/70">{n.body}</span>}<span className="text-[11px] text-brand/50">{fmtDate(n.created_at)}</span></span></button></li>)) : <li className="p-6 text-center text-sm text-brand/60">You're all caught up.</li>}</ul>
          <Link href={all} onClick={() => setOpen(false)} className="block border-t border-brand/10 px-4 py-3 text-center text-xs font-semibold uppercase tracking-widest hover:bg-sky/20">Open notification centre</Link>
        </div></>)}
      {toast && <button onClick={() => go(toast)} className="toast-in glass-strong fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl p-4 text-left shadow-2xl"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#be3455] text-white"><Icon n={KIND_ICON[toast.kind] || "bell"} className="size-4" /></span><span><b className="block text-sm">{toast.title}</b><span className="text-xs text-brand/70">{toast.body}</span></span></button>}
    </div>
  );
}

const TEAM = [
  ["vendor", "Vendors", "truck", [["All vendors", "/admin/vendors", "grid"], ["Add vendor", "/admin/vendors?add=1", "plus"]]],
  ["staff", "Staff", "users", [["All staff", "/admin/users?role=staff", "grid"], ["Add staff", "/admin/users?role=staff&new=1", "plus"]]],
];

function Profile({ user }) {
  const [sec, setSec] = useState(null);
  const router = useRouter(); const [open, setOpen] = useState(false); const [pw, setPw] = useState(false);
  const out = async () => { const d = await api("/api/auth/logout", {}); router.push(d.to); router.refresh(); };
  const switchTo = async (as) => { if (!confirm(`You will be signed out of admin and taken to the ${as} sign-in. Continue?`)) return; await api("/api/auth/logout", {}); router.push(`/crm-login?as=${as}`); router.refresh(); };
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="glass flex items-center gap-2.5 rounded-2xl py-1.5 pl-1.5 pr-3 hover:bg-white" aria-haspopup="menu" aria-expanded={open}>
        <Avatar name={user.name || user.email} className="size-9" /><span className="hidden text-left leading-tight sm:block"><span className="block text-sm font-semibold">{user.name || user.email}</span><span className="block text-[10px] uppercase tracking-widest text-brand/60">{user.role}</span></span>
      </button>
      {open && (<>
        <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
        <div role="menu" className="glass-strong !bg-white absolute right-0 z-40 mt-2 max-h-[80vh] w-64 overflow-y-auto rounded-2xl shadow-2xl">
          <div className="border-b border-brand/10 p-4"><p className="font-semibold">{user.name}</p><p className="truncate text-xs text-brand/60">{user.email}</p></div>
          {user.role === "admin" && TEAM.map(([k, label, icon, links]) => (
            <div key={k} className="border-b border-brand/10">
              <button aria-expanded={sec === k} onClick={() => setSec(sec === k ? null : k)} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-sky/20"><Icon n={icon} className="size-4" />{label}<span className={`ml-auto transition ${sec === k ? "rotate-90" : ""}`}>›</span></button>
              {sec === k && <div className="bg-brand/5 py-1">
                {links.map(([l, h, i]) => <Link key={h} role="menuitem" href={h} onClick={() => setOpen(false)} className="flex items-center gap-3 py-2.5 pl-11 pr-4 text-sm hover:bg-sky/30"><Icon n={i} className="size-4" />{l}</Link>)}
                <button role="menuitem" onClick={() => switchTo(k)} className="flex w-full items-center gap-3 py-2.5 pl-11 pr-4 text-sm hover:bg-sky/30"><Icon n="lock" className="size-4" />{k === "vendor" ? "Vendor" : "Staff"} login</button>
              </div>}
            </div>))}
          <button role="menuitem" onClick={() => { setOpen(false); setPw(true); }} className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-sky/20"><Icon n="lock" className="size-4" />Change password</button>
          <Link role="menuitem" href="/" target="_blank" className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-sky/20"><Icon n="eye" className="size-4" />View website</Link>
          <button role="menuitem" onClick={out} className="flex w-full items-center gap-3 border-t border-brand/10 px-4 py-3 text-sm font-semibold hover:bg-brand hover:text-white"><Icon n="out" className="size-4" />Log out</button>
        </div></>)}
      {pw && <Modal title="Change password" onClose={() => setPw(false)}><PasswordForm /></Modal>}
    </div>
  );
}

export default function Shell({ user, children }) {
  const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  const groups = NAV[user.role] || NAV.customer;
  const active = (h) => h === path || (h.length > 8 && path.startsWith(h + "/")) || (h === "/account" && path.startsWith("/account/bookings"));
  const nav = (
    <nav className="space-y-5 px-3 pb-6">{groups.map(([g, items]) => (
      <div key={g}><p className="mb-1.5 flex items-center gap-2 px-3 font-display text-xs font-bold uppercase tracking-[0.22em] text-[#bfe0f5]"><i className="h-px w-3 bg-[#bfe0f5]/70" />{g}<i className="h-px flex-1 bg-[#bfe0f5]/25" /></p>
        {items.map(([l, h, i]) => <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={active(h) ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active(h) ? "bg-gradient-to-r from-[#a1c5da] to-white font-bold text-brand shadow-lg" : "font-medium text-[#cfe8f8] hover:bg-white/15 hover:text-white"}`}><Icon n={i} className="size-[18px]" />{l}</Link>)}</div>))}</nav>
  );
  return (
    <div className="crm-bg flex min-h-screen">
      <div className="crm-blobs" aria-hidden="true"><i /><i /><i /></div>
      <aside className="glass-dark sticky top-0 z-10 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto lg:flex">
        <Link href="/" className="px-6 py-6"><span className="block font-display text-xl font-bold uppercase tracking-widest text-[#bfe0f5] drop-shadow">Oneclickbylucky</span><span className="mt-1.5 inline-block rounded-full bg-gradient-to-r from-[#a1c5da] to-white px-3 py-0.5 font-display text-xs font-bold uppercase tracking-[0.3em] text-brand shadow">CRM</span></Link>{nav}
      </aside>
      {open && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-brand/50 backdrop-blur-sm" onClick={() => setOpen(false)} /><aside className="glass-dark absolute inset-y-0 left-0 w-72 overflow-y-auto"><div className="flex items-center justify-between px-6 py-5"><span className="font-display text-lg font-bold uppercase tracking-widest text-[#bfe0f5]">Oneclickbylucky</span><button onClick={() => setOpen(false)} className="text-sky" aria-label="Close menu"><Icon n="x" /></button></div>{nav}</aside></div>}
      <div className="relative z-10 min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 sm:px-8">
          <button onClick={() => setOpen(true)} className="glass rounded-2xl p-2.5 lg:hidden" aria-label="Open menu"><Icon n="menu" /></button>
          <div className="glass flex items-center gap-1 rounded-2xl p-1">
            <Link href="/" target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-wider hover:bg-white"><Icon n="eye" className="size-4" /><span className="hidden sm:inline">View website</span></Link>
            <button onClick={() => router.refresh()} className="rounded-xl p-2 hover:bg-white" title="Refresh data" aria-label="Refresh"><Icon n="refresh" className="size-4" /></button>
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            <Bell role={user.role} /><Profile user={user} />
            <button onClick={async () => { const d = await api("/api/auth/logout", {}); router.push(d.to); router.refresh(); }} className={`${btnLine} !rounded-2xl !py-3`} aria-label="Log out"><Icon n="out" className="size-4" /><span className="hidden md:inline">Log out</span></button>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 pb-10 pt-3 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
