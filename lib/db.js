// Server only. Supabase Postgres through the `pg` driver. Everything here is async.
import pg from "pg";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// Postgres returns COUNT/SUM as strings by default; the app expects numbers.
pg.types.setTypeParser(20, Number);
pg.types.setTypeParser(1700, Number);

const NOW = "to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')";
const SCHEMA = `
CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY, name TEXT, email TEXT UNIQUE, phone TEXT, role TEXT NOT NULL DEFAULT 'customer', password_hash TEXT, must_change INTEGER DEFAULT 0, active INTEGER DEFAULT 1, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, expires TEXT);
CREATE TABLE IF NOT EXISTS categories(id SERIAL PRIMARY KEY, slug TEXT UNIQUE, title TEXT, text TEXT, image TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS services(id SERIAL PRIMARY KEY, slug TEXT, category TEXT, name TEXT, text TEXT, image TEXT, price INTEGER, popular INTEGER DEFAULT 0, active INTEGER DEFAULT 1, UNIQUE(category,slug));
CREATE TABLE IF NOT EXISTS packages(id SERIAL PRIMARY KEY, slug TEXT UNIQUE, event_type TEXT, tier TEXT, name TEXT, text TEXT, includes TEXT, image TEXT, price INTEGER, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS addons(id SERIAL PRIMARY KEY, slug TEXT UNIQUE, name TEXT, text TEXT, image TEXT, price INTEGER, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS activities(id SERIAL PRIMARY KEY, slug TEXT UNIQUE, name TEXT, text TEXT, image TEXT, price INTEGER, duration TEXT, suitable_for TEXT, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS gallery(id SERIAL PRIMARY KEY, category TEXT, image TEXT, caption TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS testimonials(id SERIAL PRIMARY KEY, name TEXT, event_type TEXT, rating INTEGER DEFAULT 5, text TEXT, image TEXT, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS faqs(id SERIAL PRIMARY KEY, question TEXT, answer TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS discounts(id SERIAL PRIMARY KEY, code TEXT UNIQUE, title TEXT, kind TEXT DEFAULT 'percent', value INTEGER, min_amount INTEGER DEFAULT 0, max_discount INTEGER, starts_at TEXT, ends_at TEXT, usage_limit INTEGER, used INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS offers(id SERIAL PRIMARY KEY, title TEXT, season TEXT, text TEXT, image TEXT, discount_code TEXT, starts_at TEXT, ends_at TEXT, show_on_site INTEGER DEFAULT 1, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS vendors(id SERIAL PRIMARY KEY, name TEXT, service_type TEXT, contact_person TEXT, phone TEXT, email TEXT, city TEXT, rating INTEGER DEFAULT 5, status TEXT DEFAULT 'active', notes TEXT, user_id INTEGER);
CREATE TABLE IF NOT EXISTS partners(id SERIAL PRIMARY KEY, name TEXT, type TEXT, contact_person TEXT, phone TEXT, email TEXT, referral_code TEXT UNIQUE, commission_pct INTEGER DEFAULT 10, status TEXT DEFAULT 'active', notes TEXT, user_id INTEGER);
CREATE TABLE IF NOT EXISTS inquiries(id SERIAL PRIMARY KEY, ref TEXT UNIQUE, name TEXT, phone TEXT, email TEXT, event_type TEXT, event_date TEXT, venue TEXT, message TEXT, source TEXT DEFAULT 'website', partner_id INTEGER, status TEXT DEFAULT 'new', assigned_to TEXT, notes TEXT, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')), updated_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS bookings(id SERIAL PRIMARY KEY, ref TEXT UNIQUE, user_id INTEGER, name TEXT, phone TEXT, email TEXT, event_type TEXT, event_date TEXT, venue TEXT, guests INTEGER, items TEXT, subtotal INTEGER DEFAULT 0, discount_code TEXT, discount INTEGER DEFAULT 0, total INTEGER, paid INTEGER DEFAULT 0, status TEXT DEFAULT 'pending', stage INTEGER DEFAULT 0, vendor_id INTEGER, partner_id INTEGER, inquiry_id INTEGER, notes TEXT, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS timeline(id SERIAL PRIMARY KEY, booking_id INTEGER, stage INTEGER, title TEXT, note TEXT, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS payments(id SERIAL PRIMARY KEY, booking_id INTEGER, rp_order_id TEXT, rp_payment_id TEXT UNIQUE, amount INTEGER, status TEXT DEFAULT 'created', method TEXT, note TEXT, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS notifications(id SERIAL PRIMARY KEY, audience TEXT DEFAULT 'admin', user_id INTEGER, title TEXT, body TEXT, link TEXT, kind TEXT DEFAULT 'info', dedupe TEXT UNIQUE, read INTEGER DEFAULT 0, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS reminders(id SERIAL PRIMARY KEY, title TEXT, body TEXT, due_at TEXT, audience TEXT DEFAULT 'admin', user_id INTEGER, booking_id INTEGER, repeat TEXT DEFAULT 'none', status TEXT DEFAULT 'pending', created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS files(name TEXT PRIMARY KEY, type TEXT, data BYTEA, created_at TEXT DEFAULT (${NOW}));
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS inventory(id SERIAL PRIMARY KEY, sku TEXT, name TEXT, category TEXT, unit TEXT DEFAULT 'pcs', total_qty INTEGER DEFAULT 0, min_qty INTEGER DEFAULT 0, unit_cost INTEGER, location TEXT, image TEXT, notes TEXT);
CREATE TABLE IF NOT EXISTS stock_moves(id SERIAL PRIMARY KEY, item_id INTEGER, type TEXT, qty INTEGER, total_delta INTEGER DEFAULT 0, out_delta INTEGER DEFAULT 0, booking_id INTEGER, user_id INTEGER, note TEXT, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS artists(id SERIAL PRIMARY KEY, name TEXT, art_type TEXT, phone TEXT, email TEXT, city TEXT, day_rate INTEGER, image TEXT, status TEXT DEFAULT 'active', notes TEXT);
CREATE TABLE IF NOT EXISTS artist_bookings(id SERIAL PRIMARY KEY, artist_id INTEGER, booking_id INTEGER, date TEXT, fee INTEGER, paid INTEGER DEFAULT 0, status TEXT DEFAULT 'confirmed', venue TEXT, time_slot TEXT, note TEXT, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE TABLE IF NOT EXISTS loads(booking_id INTEGER PRIMARY KEY, stage INTEGER DEFAULT 0, due_back TEXT);
CREATE TABLE IF NOT EXISTS load_events(id SERIAL PRIMARY KEY, booking_id INTEGER, stage INTEGER, by_name TEXT, created_at TEXT DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD HH24:MI:SS')));
CREATE UNIQUE INDEX IF NOT EXISTS ux_artist_day ON artist_bookings(artist_id,date) WHERE status<>'cancelled';
CREATE INDEX IF NOT EXISTS ix_book_user ON bookings(user_id); CREATE INDEX IF NOT EXISTS ix_book_phone ON bookings(phone); CREATE INDEX IF NOT EXISTS ix_inq_status ON inquiries(status);
-- Supabase exposes public tables over its REST API; with RLS on and no policies, only this server (direct connection) can read them.
DO \$\$ DECLARE t text; BEGIN FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='public' LOOP EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t); END LOOP; END \$\$;
`;

import { STAGES } from "./stages";
export { STAGES };

const g = globalThis;
const als = new AsyncLocalStorage();

function pool() {
  if (!g.__pgpool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Add your Supabase connection string to .env (see .env.example).");
    g.__pgpool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false }, max: process.env.VERCEL ? 2 : 10, idleTimeoutMillis: 20000 });
  }
  return g.__pgpool;
}
const init = () => (g.__pgready ??= pool().query(SCHEMA).catch((e) => { g.__pgready = null; throw e; }));

// The code was written with SQLite-style SQL; this small translation keeps it readable.
const NOID = /^\s*INSERT\s+(?:OR\s+\w+\s+)?INTO\s+(settings|sessions|loads|files)\b/i;
function tr(sql) {
  let i = 0;
  let s = sql.replace(/\?/g, () => `$${++i}`).replace(/CURRENT_TIMESTAMP/g, NOW).replace(/\bLIKE\b/g, "ILIKE");
  if (/^\s*INSERT\s+OR\s+IGNORE/i.test(s)) s = s.replace(/INSERT\s+OR\s+IGNORE/i, "INSERT") + " ON CONFLICT DO NOTHING";
  return s;
}
async function exec(sql, params) {
  await init();
  const c = als.getStore() ?? pool();
  return c.query(sql, params.map((p) => (p === undefined ? null : p)));
}

export const all = async (sql, ...p) => (await exec(tr(sql), p)).rows;
export const get = async (sql, ...p) => (await exec(tr(sql), p)).rows[0];
export async function run(sql, ...p) {
  let s = tr(sql);
  if (/^\s*INSERT/i.test(s) && !NOID.test(s) && !/RETURNING/i.test(s)) s += " RETURNING id";
  const r = await exec(s, p);
  return { changes: r.rowCount, lastInsertRowid: r.rows?.[0]?.id };
}
// One writer at a time: the advisory lock replaces SQLite's BEGIN IMMEDIATE, so stock and payments cannot race.
export async function tx(fn) {
  if (als.getStore()) return fn();
  await init();
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7001)");
    const r = await als.run(client, fn);
    await client.query("COMMIT");
    return r;
  } catch (e) { await client.query("ROLLBACK").catch(() => {}); throw e; }
  finally { client.release(); }
}

export const hashPassword = (pw) => { const salt = randomBytes(16).toString("hex"); return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`; };
export function checkPassword(pw, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex"), b = scryptSync(String(pw), salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const slugify = (s) => String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const newRef = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${randomBytes(2).toString("hex").toUpperCase()}`;
export const setting = async (k, d = "") => (await get("SELECT value FROM settings WHERE key=?", k))?.value ?? d;
export const setSetting = (k, v) => run("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", k, String(v));

export async function notify({ audience = "admin", user_id = null, title, body = "", link = "", kind = "info", dedupe = null }) {
  await run("INSERT INTO notifications(audience,user_id,title,body,link,kind,dedupe) VALUES(?,?,?,?,?,?,?) ON CONFLICT (dedupe) DO NOTHING", audience, user_id, title, body, link, kind, dedupe);
}

// Runs an async step for each item, one after another (order matters for ids and seeding).
export const each = async (list, fn) => { for (let i = 0; i < list.length; i++) await fn(list[i], i); };
