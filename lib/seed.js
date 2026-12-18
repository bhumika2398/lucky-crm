// Runs once on first start: fills an empty database from the original hard-coded catalogue.
import { each, get, run, tx, hashPassword, setSetting, slugify } from "./db";
import { categories, services, packages, addons, popular } from "./catalog.seed";
import { gallery } from "./gallery";
import { faqs, site } from "./site";

export async function seedIfEmpty() {
  if (!await get("SELECT 1 x FROM users WHERE role='admin'")) {
    const prod = process.env.NODE_ENV === "production";
    const email = process.env.ADMIN_EMAIL || (prod ? null : "admin@oneclickbylucky.local");
    const pw = process.env.ADMIN_PASSWORD || (prod ? null : "ChangeMe@123");
    if (email && pw) await run("INSERT INTO users(name,email,role,password_hash,must_change) VALUES(?,?,?,?,?)", "Admin", email.toLowerCase(), "admin", hashPassword(pw), prod ? 1 : 0); // forced change only in production
    else console.warn("[crm] Set ADMIN_EMAIL and ADMIN_PASSWORD to create the first admin.");
  }
  if (await get("SELECT 1 x FROM categories")) return;
  await tx(async () => {
    await each(categories, async (c, i) => await run("INSERT INTO categories(slug,title,text,image,sort) VALUES(?,?,?,?,?)", c.slug, c.title, c.text, c.image, i));
    const pop = new Set(popular.map((p) => p.id));
    await each(services, async (s) => await run("INSERT INTO services(slug,category,name,text,image,price,popular) VALUES(?,?,?,?,?,?,?)", s.slug, s.category, s.name, s.text, s.image, s.price, pop.has(s.id) ? 1 : 0));
    await each(packages, async (p) => await run("INSERT INTO packages(slug,event_type,tier,name,text,includes,image,price) VALUES(?,?,?,?,?,?,?,?)", p.slug, p.eventType, p.tier, p.name, p.text, p.includes.join("\n"), p.image, p.price));
    await each(addons, async (a) => await run("INSERT INTO addons(slug,name,text,image,price) VALUES(?,?,?,?,?)", slugify(a.name), a.name, a.text, a.image, a.price));
    await each(gallery, async (g, i) => await run("INSERT INTO gallery(category,image,caption,sort) VALUES(?,?,?,?)", g.category, g.src, "", i));
    await each(faqs, async ([q, a], i) => await run("INSERT INTO faqs(question,answer,sort) VALUES(?,?,?)", q, a, i));
    await each([["Kids party activities", "Games, face painting and a magician for children's parties.", "2 hours"], ["Live food counter", "Chaat, dosa or pasta counter run by our chefs.", "3 hours"], ["Photo booth", "Props, backdrop and instant prints.", "3 hours"]],
      async ([n, t, d]) => await run("INSERT INTO activities(slug,name,text,image,duration) VALUES(?,?,?,?,?)", slugify(n), n, t, "/images/new/balloons.jpg", d));
    await run("INSERT INTO discounts(code,title,kind,value,min_amount,max_discount) VALUES('WELCOME10','Welcome offer','percent',10,10000,5000)");
    await run("INSERT INTO offers(title,season,text,image,discount_code,show_on_site) VALUES(?,?,?,?,?,1)", "Wedding season offer", "Wedding season", "10% off your first booking above ₹10,000.", "/images/new/wedding-arch.jpg", "WELCOME10");
    await setSetting("business_name", site.name);
    await setSetting("advance_percent", "30");
  });
}
