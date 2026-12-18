// Sample data so every CRM section can be tried and shown to a client. Runs once. Set DEMO_DATA=off to skip.
import { each, all, get, run, hashPassword, setSetting, setting, notify } from "./db";
import { makeBooking, recordPayment, setStage } from "./crm";
import { getCatalogData } from "./store";

const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const ago = (h) => new Date(Date.now() - h * 36e5).toISOString().replace("T", " ").slice(0, 19);
const PW = hashPassword("Demo@12345");

export async function seedDemo() {
  if (await setting("demo_seeded")) return;
  // Sample prices so checkout, coupons and payments can be tested.
  const tier = { basic: 15000, premium: 35000, luxury: 75000 };
  for (const p of await all("SELECT id,tier,event_type FROM packages WHERE price IS NULL")) await run("UPDATE packages SET price=? WHERE id=?", tier[p.tier] * (p.event_type === "Wedding" ? 2 : 1), p.id);
  await run("UPDATE addons SET price=500+ (id*350) WHERE price IS NULL");
  await run("UPDATE activities SET price=3000+id*1500 WHERE price IS NULL");
  await run("UPDATE services SET price=2500+ (id%9)*1500 WHERE price IS NULL AND category IN ('decor','photography','sound-lighting','birthdays','family')");

  const users = [["Priya Sharma", "priya.sharma@example.com", "9845012345"], ["Arjun Mehta", "arjun.mehta@example.com", "9845023456"], ["Fatima Khan", "fatima.khan@example.com", "9845034567"], ["Rahul Verma", "rahul.verma@example.com", "9845045678"], ["Ananya Iyer", "ananya.iyer@example.com", "9845056789"], ["Karthik Reddy", "karthik.reddy@example.com", "9845067890"]];
  for (const [n, e, p] of users) await run("INSERT OR IGNORE INTO users(name,email,phone,role,password_hash) VALUES(?,?,?, 'customer', ?)", n, e, p, PW);
  await run("INSERT OR IGNORE INTO users(name,email,phone,role,password_hash) VALUES('Lucky Manager','manager@oneclickbylucky.local','9620115303','admin',?)", PW);

  const vendors = [["Bloom & Petal Decor", "Decor & florals", "Meera Nair", "9900011111", "vendor@demo.in", 5], ["Spice Route Caterers", "Catering", "Imran Pasha", "9900022222", "spice@demo.in", 4], ["Lens Story Photography", "Photography", "Joel D'Souza", "9900033333", "lens@demo.in", 5], ["SoundWave AV", "Sound & lighting", "Naveen K", "9900044444", "sound@demo.in", 4]];
  await each(vendors, async ([n, t, c, ph, e, r], i) => {
    let uid = null;
    if (i === 0) uid = Number((await run("INSERT INTO users(name,email,phone,role,password_hash) VALUES(?,?,?,'vendor',?)", n, e, ph, PW)).lastInsertRowid);
    await run("INSERT INTO vendors(name,service_type,contact_person,phone,email,city,rating,status,notes,user_id) VALUES(?,?,?,?,?,?,?,?,?,?)", n, t, c, ph, e, "Bengaluru", r, "active", "Preferred vendor", uid);
  });
  const partners = [["Grand Orchid Banquets", "Venue", "Sanjay Rao", "9811100001", "partner@demo.in", "ORCHID", 10], ["Silk Route Wedding Planners", "Planner", "Divya Menon", "9811100002", "silk@demo.in", "SILKROUTE", 12], ["Sunrise Resorts", "Hotel", "Anil George", "9811100003", "sunrise@demo.in", "SUNRISE", 8]];
  await each(partners, async ([n, t, c, ph, e, code, pct], i) => {
    let uid = null;
    if (i === 0) uid = Number((await run("INSERT INTO users(name,email,phone,role,password_hash) VALUES(?,?,?,'partner',?)", n, e, ph, PW)).lastInsertRowid);
    await run("INSERT INTO partners(name,type,contact_person,phone,email,referral_code,commission_pct,status,user_id) VALUES(?,?,?,?,?,?,?,'active',?)", n, t, c, ph, e, code, pct, uid);
  });

  const inq = [["Sneha Kapoor", "9876500001", "Wedding", 40, "Bangalore Palace Grounds", "Looking for a full wedding decor + sangeet setup for 300 guests.", "new", "website", 3], ["Vikram Singh", "9876500002", "Birthday", 12, "Kothanur Clubhouse", "Son's 5th birthday, superhero theme.", "new", "website", 6], ["Neha Joshi", "9876500003", "Corporate", 25, "Whitefield Tech Park", "Annual day for 150 employees.", "in_progress", "whatsapp", 30], ["Ravi Teja", "9876500004", "Family Ceremony", 18, "Hennur", "Housewarming pooja and decor.", "in_progress", "website", 52], ["Aisha Begum", "9876500005", "Wedding", 70, "Nandi Hills Resort", "Pre-wedding shoot and haldi setup.", "responded", "partner", 80], ["Manoj Pillai", "9876500006", "Birthday", 9, "Home, HRBR Layout", "Mermaid-themed 3rd birthday.", "responded", "website", 100], ["Deepa Krishnan", "9876500007", "Family Ceremony", -5, "Kalyana Mantapa, Yelahanka", "Baby shower. Already booked another vendor.", "closed", "website", 200], ["Tarun Gupta", "9876500008", "Corporate", 33, "MG Road", "Product launch event.", "new", "date-check", 1]];
  await each(inq, async ([n, ph, ev, d, v, m, st, src, h], i) => {
    const pid = src === "partner" ? (await get("SELECT id FROM partners WHERE referral_code='SILKROUTE'"))?.id : null;
    await run("INSERT INTO inquiries(ref,name,phone,email,event_type,event_date,venue,message,source,partner_id,status,assigned_to,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)", `INQ-DEMO${i + 1}`, n, ph, `${n.split(" ")[0].toLowerCase()}@example.com`, ev, day(d), v, m, src, pid, st, st === "new" ? "" : "Dushanth", ago(h));
  });

  // Bookings go through the real code path so tracking, payments and notifications are genuine.
  const cat = await getCatalogData();
  const pk = (slug) => `package/${slug}`;
  const find = (pred) => cat.services.find(pred)?.id;
  const customers = await all("SELECT id,name,email,phone FROM users WHERE role='customer' ORDER BY id");
  const vend = await all("SELECT id FROM vendors ORDER BY id");
  const plan = [
    [0, [pk("wedding-premium"), "addon/bouquets"], "WELCOME10", 28, "Wedding", "Bangalore Palace Grounds", 6, 4500, "Planning & vendors"],
    [1, [pk("birthday-basic"), "addon/return-gifts"], "", 9, "Birthday", "Kothanur Clubhouse", 2, 6000, "Advance paid"],
    [2, [pk("family-premium")], "", 4, "Family Ceremony", "Hennur Banquet", 5, 0, "Setup in progress"],
    [3, [pk("corporate-basic"), "addon/extra-lighting"], "", 2, "Corporate", "Whitefield Tech Park", 4, 0, "Event day"],
    [4, [pk("wedding-luxury")], "", -20, "Wedding", "Nandi Hills Resort", 6, 0, "Completed"],
    [5, [find((s) => s.category === "decor"), "addon/additional-balloon-decor"].filter(Boolean), "", 15, "Birthday", "Home, Indiranagar", 0, 0, "Booking received"],
  ];
  const sIdx = ["Booking received", "Confirmed", "Advance paid", "Planning & vendors", "Setup in progress", "Event day", "Completed"];
  await each(plan, async ([ci, ids, code, d, ev, venue, , , stage], i) => {
    const c = customers[ci];
    const b = await makeBooking({ name: c.name, phone: c.phone, email: c.email, event_type: ev, event_date: day(d), venue, guests: 80 + i * 40 }, ids.map((id) => ({ id, qty: 1 })), code, { userId: c.id });
    const st = sIdx.indexOf(stage);
    await run("UPDATE bookings SET vendor_id=?, partner_id=? WHERE id=?", vend[i % vend.length]?.id, i === 1 ? 1 : i === 4 ? 2 : null, b.id);
    if (b.total) {
      const full = i === 4 || i === 3;
      const pay = full ? b.total : Math.round(b.total * 0.3);
      if (st >= 2) await recordPayment(b.id, { amount: pay, method: i % 2 ? "razorpay" : "upi", rpPayment: i % 2 ? `pay_demo_${1000 + i}` : null, note: "Demo payment" });
    }
    for (let s = 1; s <= st; s++) if (s !== 2) await setStage(b.id, s, ["", "We have confirmed your date.", "", "Vendors assigned and mood board shared.", "Our team has started the setup.", "Today is the big day!", "Event completed. Thank you for choosing us!"][s]);
    if (st < 2 && i === 5) await run("UPDATE bookings SET status='pending' WHERE id=?", b.id);
  });
  await run("UPDATE bookings SET created_at=to_char(timezone('utc', now()) - (id*9) * interval '1 day', 'YYYY-MM-DD HH24:MI:SS')");
  await run("UPDATE payments SET created_at=to_char(timezone('utc', now()) - ((id-1)*27) * interval '1 day', 'YYYY-MM-DD HH24:MI:SS')"); // spread across months for the chart

  await run("INSERT OR IGNORE INTO discounts(code,title,kind,value,min_amount,max_discount,starts_at,ends_at) VALUES('DIWALI15','Diwali festive offer','percent',15,20000,8000,?,?),('XMAS10','Christmas special','percent',10,10000,5000,?,?),('FLAT2000','Flat ₹2,000 off','flat',2000,25000,NULL,?,?)", day(-10), day(20), day(5), day(40), day(-30), day(3));
  await run("INSERT INTO offers(title,season,text,image,discount_code,starts_at,ends_at,show_on_site) VALUES(?,?,?,?,?,?,?,1),(?,?,?,?,?,?,?,1),(?,?,?,?,?,?,?,0)",
    "Festival of Lights", "Diwali", "15% off décor and lighting packages for Diwali gatherings.", "/images/new/candle-table.jpg", "DIWALI15", day(-10), day(20),
    "Merry & Bright", "Christmas", "10% off family and corporate Christmas celebrations.", "/images/new/gift-boxes.jpg", "XMAS10", day(5), day(40),
    "Early-bird weddings", "Wedding season", "Book 6 months ahead and save ₹2,000.", "/images/new/wedding-arch.jpg", "FLAT2000", day(-30), day(3));
  await each([["Priya Sharma", "Wedding", 5, "Lucky and her team made our wedding feel effortless. The décor was beyond what we imagined."], ["Arjun Mehta", "Birthday", 5, "My daughter's party was magical. Everything was on time and the kids loved the activities."], ["Fatima Khan", "Family Ceremony", 4, "Beautiful baby shower setup, very professional and warm team."], ["Rahul Verma", "Corporate", 5, "Our annual day ran flawlessly. Highly recommended."]],
    async ([n, e, r, t]) => await run("INSERT INTO testimonials(name,event_type,rating,text) VALUES(?,?,?,?)", n, e, r, t));
  await run("INSERT INTO reminders(title,body,due_at,audience,repeat) VALUES(?,?,?,?,?),(?,?,?,?,?),(?,?,?,?,?)",
    "Call vendors for weekend events", "Confirm Bloom & Petal and SoundWave for Saturday.", `${day(1)}T09:00`, "admin", "none",
    "Weekly vendor payouts review", "Check pending vendor balances.", `${day(3)}T17:00`, "admin", "weekly",
    "Festive offers going live", "Announce Diwali offer to all customers.", `${day(0)}T00:00`, "customer", "none");
  await notify({ title: "Welcome to your CRM", body: "Demo data has been loaded so you can explore every section.", link: "/admin", kind: "info" });
  await setSetting("demo_seeded", "1");
}
