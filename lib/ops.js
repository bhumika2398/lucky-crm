// Server only. Inventory stock movements and per-day artist bookings.
import { each, all, get, run, tx, notify, hashPassword, setting, setSetting } from "./db";

const fail = (m, status = 400) => Object.assign(new Error(m), { status });
const clean = (v, n = 300) => String(v ?? "").trim().slice(0, n);
export const localDay = (offset = 0) => { const d = new Date(Date.now() + offset * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

// ---------- inventory ----------
export const stockItems = async () => (await all(`SELECT i.*, COALESCE((SELECT SUM(out_delta) FROM stock_moves m WHERE m.item_id=i.id),0) out_qty FROM inventory i ORDER BY i.name`)).map((i) => ({ ...i, available: i.total_qty - i.out_qty }));
export const stockMoves = async (limit = 60) => await all(`SELECT m.*, i.name item, i.unit, b.ref, u.name by_name FROM stock_moves m JOIN inventory i ON i.id=m.item_id LEFT JOIN bookings b ON b.id=m.booking_id LEFT JOIN users u ON u.id=m.user_id ORDER BY m.id DESC LIMIT ?`, limit);
export const outstanding = async () => await all(`SELECT m.item_id, m.booking_id, i.name item, i.unit, b.ref, b.name customer, b.event_date, SUM(m.out_delta) qty FROM stock_moves m JOIN inventory i ON i.id=m.item_id JOIN bookings b ON b.id=m.booking_id GROUP BY m.item_id, m.booking_id, i.name, i.unit, b.ref, b.name, b.event_date HAVING SUM(m.out_delta)>0 ORDER BY b.event_date`);

export async function lowStockAlert(itemId) {
  const i = (await stockItems()).find((x) => x.id === itemId);
  if (!i || i.available > i.min_qty) return;
  const n = { title: `Low stock: ${i.name}`, body: `${i.available} ${i.unit} available (minimum ${i.min_qty}).`, kind: "reminder" };
  const key = `low:${i.id}:${localDay()}`;
  await notify({ ...n, link: "/admin/inventory", dedupe: key });
  for (const u of await all("SELECT id FROM users WHERE role='staff' AND active=1")) await notify({ ...n, audience: "user", user_id: u.id, link: "/staff/inventory", dedupe: `${key}:${u.id}` });
}

export async function moveStock(user, { item_id, type, qty, booking_id, note }) {
  const staffOk = ["issue", "return", "damage"];
  if (![...staffOk, "purchase"].includes(type)) throw fail("Choose a movement type.");
  if (user.role !== "admin" && !staffOk.includes(type)) throw fail("Only an admin can add purchased stock.", 403);
  const q = Math.round(Number(qty));
  if (!(q > 0)) throw fail("Enter a quantity above zero.");
  const itemId = Number(item_id), bid = Number(booking_id) || null;
  await tx(async () => {
    if (type === "issue" && bid && !await get("SELECT 1 x FROM stock_moves WHERE booking_id=? GROUP BY item_id HAVING SUM(out_delta)>0", bid)) { await run("DELETE FROM loads WHERE booking_id=?", bid); await run("DELETE FROM load_events WHERE booking_id=?", bid); }
    const i = (await stockItems()).find((x) => x.id === itemId);
    if (!i) throw fail("Item not found.", 404);
    if (bid && !await get("SELECT id FROM bookings WHERE id=?", bid)) throw fail("Booking not found.", 404);
    const held = bid ? (await get("SELECT COALESCE(SUM(out_delta),0) n FROM stock_moves WHERE item_id=? AND booking_id=?", itemId, bid)).n : 0;
    let total = 0, out = 0;
    if (type === "purchase") total = q;
    else if (type === "issue") { if (!bid) throw fail("Pick the booking these items are going to."); if (q > i.available) throw fail(`Only ${i.available} ${i.unit} available.`); out = q; }
    else if (type === "return") { if (!bid) throw fail("Pick the booking the items are coming back from."); if (q > held) throw fail(`Only ${held} ${i.unit} are out on that booking.`); out = -q; }
    else if (bid) { if (q > held) throw fail(`Only ${held} ${i.unit} are out on that booking.`); total = -q; out = -q; }
    else { if (q > i.available) throw fail(`Only ${i.available} ${i.unit} in store.`); total = -q; }
    await run("UPDATE inventory SET total_qty=total_qty+? WHERE id=?", total, itemId);
    await run("INSERT INTO stock_moves(item_id,type,qty,total_delta,out_delta,booking_id,user_id,note) VALUES(?,?,?,?,?,?,?,?)", itemId, type, q, total, out, bid, user.id, clean(note));
  });
  await lowStockAlert(itemId);
}

// ---------- load tracking: one load per booking, from the store to the venue and back ----------
const LAST_STAGE = 3;
const nextDay = (d) => { if (!d) return ""; const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
export async function loads() {
  // Three queries sent together, instead of three per booking.
  const [out, venues, rows, events] = await Promise.all([
    outstanding(),
    all("SELECT id,venue FROM bookings"),
    all("SELECT * FROM loads"),
    all("SELECT booking_id,stage,by_name,created_at FROM load_events ORDER BY id"),
  ]);
  const venue = new Map(venues.map((v) => [v.id, v.venue])), row = new Map(rows.map((r) => [r.booking_id, r]));
  const map = new Map();
  for (const o of out) {
    if (!map.has(o.booking_id)) {
      const l = row.get(o.booking_id), due = l?.due_back || nextDay(o.event_date);
      map.set(o.booking_id, { booking_id: o.booking_id, ref: o.ref, customer: o.customer, event_date: o.event_date, venue: venue.get(o.booking_id), stage: l?.stage || 0, due_back: due, overdue: !!due && due < localDay(), items: [], events: events.filter((e) => e.booking_id === o.booking_id) });
    }
    map.get(o.booking_id).items.push({ item_id: o.item_id, item: o.item, unit: o.unit, qty: o.qty });
  }
  return [...map.values()];
}
export async function updateLoad(user, { booking_id, stage, due_back }) {
  const l = (await loads()).find((x) => x.booking_id === Number(booking_id));
  if (!l) throw fail("Nothing is out on that booking.", 404);
  const s = stage == null ? l.stage : Number(stage);
  if (!Number.isInteger(s) || s < 0 || s > LAST_STAGE) throw fail("Unknown stage.");
  if (due_back != null && !/^\d{4}-\d{2}-\d{2}$/.test(due_back)) throw fail("Choose a return date.");
  await run("INSERT INTO loads(booking_id,stage,due_back) VALUES(?,?,?) ON CONFLICT(booking_id) DO UPDATE SET stage=excluded.stage, due_back=excluded.due_back", l.booking_id, s, due_back ?? l.due_back);
  if (s !== l.stage) await run("INSERT INTO load_events(booking_id,stage,by_name) VALUES(?,?,?)", l.booking_id, s, user.name || user.email);
}
export async function overdueAlerts() {
  for (const l of (await loads()).filter((x) => x.overdue)) {
    const n = { title: `Stock overdue: ${l.ref}`, body: `${l.items.map((i) => `${i.qty} ${i.item}`).join(", ")} was due back on ${l.due_back}.`, kind: "reminder" };
    const key = `due:${l.booking_id}:${l.due_back}`;
    await notify({ ...n, link: "/admin/inventory", dedupe: key });
    for (const u of await all("SELECT id FROM users WHERE role='staff' AND active=1")) await notify({ ...n, audience: "user", user_id: u.id, link: "/staff/inventory", dedupe: `${key}:${u.id}` });
  }
}

// ---------- artists ----------
export const ARTIST_STATUSES = ["tentative", "confirmed", "completed", "cancelled"];
export const artistDays = async () => await all(`SELECT d.*, a.name artist, a.art_type, a.phone, b.ref, b.name customer, b.event_type FROM artist_bookings d JOIN artists a ON a.id=d.artist_id LEFT JOIN bookings b ON b.id=d.booking_id ORDER BY d.date, a.name`);

const taken = (e) => (/UNIQUE|duplicate key/i.test(e.message) ? fail("That artist is already booked on this date.") : e);

export async function bookArtist(input) {
  const a = await get("SELECT * FROM artists WHERE id=?", Number(input.artist_id));
  if (!a) throw fail("Choose an artist.");
  if (a.status !== "active") throw fail(`${a.name} is marked inactive.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date || "")) throw fail("Choose a date.");
  const bid = Number(input.booking_id) || null;
  const bk = bid ? await get("SELECT * FROM bookings WHERE id=?", bid) : null;
  if (bid && !bk) throw fail("Booking not found.", 404);
  const fee = input.fee === "" || input.fee == null ? a.day_rate : Math.max(0, Math.round(Number(input.fee)) || 0);
  const status = ARTIST_STATUSES.includes(input.status) ? input.status : "confirmed";
  try { await run("INSERT INTO artist_bookings(artist_id,booking_id,date,fee,status,venue,time_slot,note) VALUES(?,?,?,?,?,?,?,?)", a.id, bid, input.date, fee, status, clean(input.venue) || bk?.venue || "", clean(input.time_slot, 60), clean(input.note)); }
  catch (e) { throw taken(e); }
}

export async function updateArtistDay(input) {
  const d = await get("SELECT * FROM artist_bookings WHERE id=?", Number(input.id));
  if (!d) throw fail("Not found.", 404);
  const status = ARTIST_STATUSES.includes(input.status) ? input.status : d.status;
  try { await run("UPDATE artist_bookings SET status=?,paid=? WHERE id=?", status, "paid" in input ? (input.paid ? 1 : 0) : d.paid, d.id); }
  catch (e) { throw taken(e); }
}
export const removeArtistDay = async (id) => await run("DELETE FROM artist_bookings WHERE id=?", Number(id));

// ---------- sample data (once; DEMO_DATA=off skips it) ----------
export async function seedOps() {
  if (process.env.DEMO_DATA === "off" || await setting("ops_seeded")) return;
  await run("INSERT OR IGNORE INTO users(name,email,phone,role,password_hash) VALUES('Ramesh (Store)','staff@demo.in','9900055555','staff',?)", hashPassword("Demo@12345"));
  const items = [["CHR-01", "Banquet chairs", "Furniture", "pcs", 300, 50, 450], ["TBL-01", "Round tables", "Furniture", "pcs", 40, 10, 2200], ["LGT-01", "LED par lights", "Lighting", "pcs", 48, 12, 1800], ["SND-01", "PA speakers", "Sound", "pcs", 12, 4, 14000], ["DEC-01", "Floral arch frames", "Decor", "pcs", 6, 2, 3500], ["DEC-02", "Backdrop drapes", "Decor", "sets", 15, 5, 1200], ["PRP-01", "Photo booth props", "Props", "sets", 8, 3, 900], ["SUP-01", "Balloon packs", "Consumables", "packs", 25, 30, 150]];
  for (const [sku, name, cat, unit, total, min, cost] of items) await run("INSERT INTO inventory(sku,name,category,unit,total_qty,min_qty,unit_cost,location) VALUES(?,?,?,?,?,?,?,?)", sku, name, cat, unit, total, min, cost, "Kothanur store");
  const artists = [["DJ Arvind", "DJ", "9900100001", 12000], ["Kavya Dance Troupe", "Dancers", "9900100002", 18000], ["Magician Sameer", "Magician", "9900100003", 6000], ["Nisha Mehendi Art", "Mehendi artist", "9900100004", 5000], ["The Raaga Band", "Live band", "9900100005", 35000], ["Anchor Rohit", "Emcee", "9900100006", 8000]];
  for (const [n, t, p, r] of artists) await run("INSERT INTO artists(name,art_type,phone,city,day_rate,status) VALUES(?,?,?, 'Bengaluru',?, 'active')", n, t, p, r);
  const admin = await get("SELECT id,role FROM users WHERE role='admin' ORDER BY id");
  const bks = await all("SELECT id,event_date,venue FROM bookings WHERE status IN ('pending','confirmed') AND event_date>=? ORDER BY event_date", localDay());
  const ids = (await all("SELECT id FROM inventory ORDER BY id")).map((x) => x.id);
  await each(bks.slice(0, 3), async (b, i) => { await moveStock(admin, { item_id: ids[0], type: "issue", qty: 60 + i * 20, booking_id: b.id }); await moveStock(admin, { item_id: ids[2], type: "issue", qty: 8 + i * 2, booking_id: b.id }); });
  const ar = (await all("SELECT id FROM artists ORDER BY id")).map((x) => x.id);
  await each(bks, async (b, i) => { await bookArtist({ artist_id: ar[i % ar.length], date: b.event_date, booking_id: b.id, time_slot: "6 PM – 10 PM" }); if (i < 2) await bookArtist({ artist_id: ar[(i + 3) % ar.length], date: b.event_date, booking_id: b.id, status: "tentative", time_slot: "4 PM – 7 PM" }); });
  await bookArtist({ artist_id: ar[0], date: localDay(), venue: "Kothanur studio", note: "Rehearsal", time_slot: "11 AM – 1 PM" });
  await lowStockAlert(ids[7]);
  await setSetting("ops_seeded", "1");
}
