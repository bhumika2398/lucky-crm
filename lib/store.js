// Server only. Reads the live catalogue from the CRM database in the shapes the website already uses.
import { all, get } from "./db";
import { seedIfEmpty } from "./seed";
import { seedDemo } from "./demo";
import { seedOps } from "./ops";
import { withHelpers } from "./catalog";
import { testimonials as staticTestimonials } from "./site";

let seeded = false;
export function ready() {
  if (seeded) return;
  seeded = true;
  seedIfEmpty();
  if (process.env.DEMO_DATA !== "off") seedDemo(); // sample data for client review; set DEMO_DATA=off to disable
  seedOps();
}

export const getCatalog = () => withHelpers(getCatalogData());

// Plain data only (no functions), safe to hand to client components.
export function getCatalogData() {
  ready();
  const cats = all("SELECT * FROM categories WHERE active=1 ORDER BY sort,id");
  const rows = all("SELECT * FROM services WHERE active=1 ORDER BY id");
  const catTitle = Object.fromEntries(cats.map((c) => [c.slug, c.title]));
  const services = rows.filter((s) => catTitle[s.category]).map((s) => ({
    id: `${s.category}/${s.slug}`, slug: s.slug, name: s.name, kind: "Service", category: s.category, categoryTitle: catTitle[s.category],
    text: s.text, image: s.image, price: s.price, popular: !!s.popular, href: `/services/${s.category}/${s.slug}`,
  }));
  const categories = cats.map((c) => ({ slug: c.slug, title: c.title, text: c.text, image: c.image, names: services.filter((s) => s.category === c.slug).map((s) => s.name) }));
  const packages = all("SELECT * FROM packages WHERE active=1 ORDER BY id").map((p) => ({
    id: `package/${p.slug}`, slug: p.slug, kind: "Package", name: p.name, tier: p.tier, tierName: p.name.split("·")[1]?.trim() || p.tier, eventType: p.event_type,
    text: p.text, includes: String(p.includes || "").split("\n").filter(Boolean), image: p.image, price: p.price, href: `/packages/${p.slug}`,
  }));
  const addons = all("SELECT * FROM addons WHERE active=1 ORDER BY id").map((a) => ({ id: `addon/${a.slug}`, name: a.name, text: a.text, image: a.image, kind: "Add-on", price: a.price, href: "/add-ons" }));
  const activities = all("SELECT * FROM activities WHERE active=1 ORDER BY id").map((a) => ({ id: `activity/${a.slug}`, name: a.name, text: a.text, image: a.image, kind: "Activity", price: a.price, duration: a.duration, href: "/add-ons" }));
  const gal = all("SELECT * FROM gallery WHERE active=1 ORDER BY sort,id");
  const gallery = gal.map((g, i) => ({ category: g.category, src: g.image, alt: g.caption || `${g.category} sample ${i + 1}` }));
  const galleryFilters = [...new Set(gal.map((g) => g.category))];
  const now = new Date().toISOString().slice(0, 10);
  const offers = all("SELECT o.*, d.kind dkind, d.value dvalue FROM offers o LEFT JOIN discounts d ON d.code=o.discount_code WHERE o.active=1 AND o.show_on_site=1 AND (o.starts_at IS NULL OR o.starts_at='' OR o.starts_at<=?) AND (o.ends_at IS NULL OR o.ends_at='' OR o.ends_at>=?)", now, now);
  const faqs = all("SELECT question,answer FROM faqs WHERE active=1 ORDER BY sort,id").map((f) => [f.question, f.answer]);
  const dbT = all("SELECT name,event_type eventType,rating,text,image FROM testimonials WHERE active=1 ORDER BY id DESC");
  return ({ categories, services, popular: services.filter((s) => s.popular), packages, addons, activities, gallery, galleryFilters, offers, faqs, testimonials: dbT.length ? dbT : staticTestimonials });
}

export const findUserByEmail = (e) => get("SELECT * FROM users WHERE email=?", String(e || "").toLowerCase());
