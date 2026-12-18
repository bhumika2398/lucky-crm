// Server only. Reads the live catalogue from the CRM database in the shapes the website already uses.
import { cache } from "react";
import { AsyncLocalStorage } from "node:async_hooks";
import { all, get } from "./db";
import { seedIfEmpty } from "./seed";
import { seedDemo } from "./demo";
import { seedOps } from "./ops";
import { withHelpers } from "./catalog";
import { testimonials as staticTestimonials } from "./site";

const seeding = new AsyncLocalStorage(); // seeding code calls ready() itself; let that through
const g = globalThis;
// First request seeds an empty database; concurrent requests wait for it instead of racing.
export async function ready() {
  if (seeding.getStore()) return;
  g.__crmReady ??= seeding.run(true, async () => {
    await seedIfEmpty();
    if (process.env.DEMO_DATA !== "off") await seedDemo(); // sample data for client review; set DEMO_DATA=off to disable
    await seedOps();
  }).catch((e) => { g.__crmReady = undefined; throw e; });
  await g.__crmReady;
}

export const getCatalog = async () => withHelpers(await getCatalogData());

// Plain data only (no functions), safe to hand to client components.
export const getCatalogData = cache(async function getCatalogData() {
  await ready();
  const now = new Date().toISOString().slice(0, 10);
  // Fired together: each query is a network round trip, so running them one by one is slow.
  const Q = {
    cats: all("SELECT * FROM categories WHERE active=1 ORDER BY sort,id"),
    rows: all("SELECT * FROM services WHERE active=1 ORDER BY id"),
    packages: all("SELECT * FROM packages WHERE active=1 ORDER BY id"),
    addons: all("SELECT * FROM addons WHERE active=1 ORDER BY id"),
    activities: all("SELECT * FROM activities WHERE active=1 ORDER BY id"),
    gal: all("SELECT * FROM gallery WHERE active=1 ORDER BY sort,id"),
    offers: all("SELECT o.*, d.kind dkind, d.value dvalue FROM offers o LEFT JOIN discounts d ON d.code=o.discount_code WHERE o.active=1 AND o.show_on_site=1 AND (o.starts_at IS NULL OR o.starts_at='' OR o.starts_at<=?) AND (o.ends_at IS NULL OR o.ends_at='' OR o.ends_at>=?)", now, now),
    faqs: all("SELECT question,answer FROM faqs WHERE active=1 ORDER BY sort,id"),
    dbT: all("SELECT name,event_type eventType,rating,text,image FROM testimonials WHERE active=1 ORDER BY id DESC"),
  };
  const cats = await Q.cats;
  const rows = await Q.rows;
  const catTitle = Object.fromEntries(cats.map((c) => [c.slug, c.title]));
  const services = rows.filter((s) => catTitle[s.category]).map((s) => ({
    id: `${s.category}/${s.slug}`, slug: s.slug, name: s.name, kind: "Service", category: s.category, categoryTitle: catTitle[s.category],
    text: s.text, image: s.image, price: s.price, popular: !!s.popular, href: `/services/${s.category}/${s.slug}`,
  }));
  const categories = cats.map((c) => ({ slug: c.slug, title: c.title, text: c.text, image: c.image, names: services.filter((s) => s.category === c.slug).map((s) => s.name) }));
  const packages = (await Q.packages).map((p) => ({
    id: `package/${p.slug}`, slug: p.slug, kind: "Package", name: p.name, tier: p.tier, tierName: p.name.split("·")[1]?.trim() || p.tier, eventType: p.event_type,
    text: p.text, includes: String(p.includes || "").split("\n").filter(Boolean), image: p.image, price: p.price, href: `/packages/${p.slug}`,
  }));
  const addons = (await Q.addons).map((a) => ({ id: `addon/${a.slug}`, name: a.name, text: a.text, image: a.image, kind: "Add-on", price: a.price, href: "/add-ons" }));
  const activities = (await Q.activities).map((a) => ({ id: `activity/${a.slug}`, name: a.name, text: a.text, image: a.image, kind: "Activity", price: a.price, duration: a.duration, href: "/add-ons" }));
  const gal = await Q.gal;
  const gallery = gal.map((g, i) => ({ category: g.category, src: g.image, alt: g.caption || `${g.category} sample ${i + 1}` }));
  const galleryFilters = [...new Set(gal.map((g) => g.category))];
  const offers = await Q.offers;
  const faqs = (await Q.faqs).map((f) => [f.question, f.answer]);
  const dbT = await Q.dbT;
  return ({ categories, services, popular: services.filter((s) => s.popular), packages, addons, activities, gallery, galleryFilters, offers, faqs, testimonials: dbT.length ? dbT : staticTestimonials });
});

export const findUserByEmail = async (e) => await get("SELECT * FROM users WHERE email=?", String(e || "").toLowerCase());
