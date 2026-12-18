// Server only. SQLite via Node's built-in driver; swap this file for Postgres when you deploy.
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, phone TEXT, role TEXT NOT NULL DEFAULT 'customer', password_hash TEXT, must_change INTEGER DEFAULT 0, active INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, expires TEXT);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY, slug TEXT UNIQUE, title TEXT, text TEXT, image TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS services(id INTEGER PRIMARY KEY, slug TEXT, category TEXT, name TEXT, text TEXT, image TEXT, price INTEGER, popular INTEGER DEFAULT 0, active INTEGER DEFAULT 1, UNIQUE(category,slug));
CREATE TABLE IF NOT EXISTS packages(id INTEGER PRIMARY KEY, slug TEXT UNIQUE, event_type TEXT, tier TEXT, name TEXT, text TEXT, includes TEXT, image TEXT, price INTEGER, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS addons(id INTEGER PRIMARY KEY, slug TEXT UNIQUE, name TEXT, text TEXT, image TEXT, price INTEGER, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS activities(id INTEGER PRIMARY KEY, slug TEXT UNIQUE, name TEXT, text TEXT, image TEXT, price INTEGER, duration TEXT, suitable_for TEXT, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS gallery(id INTEGER PRIMARY KEY, category TEXT, image TEXT, caption TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS testimonials(id INTEGER PRIMARY KEY, name TEXT, event_type TEXT, rating INTEGER DEFAULT 5, text TEXT, image TEXT, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS faqs(id INTEGER PRIMARY KEY, question TEXT, answer TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS discounts(id INTEGER PRIMARY KEY, code TEXT UNIQUE, title TEXT, kind TEXT DEFAULT 'percent', value INTEGER, min_amount INTEGER DEFAULT 0, max_discount INTEGER, starts_at TEXT, ends_at TEXT, usage_limit INTEGER, used INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS offers(id INTEGER PRIMARY KEY, title TEXT, season TEXT, text TEXT, image TEXT, discount_code TEXT, starts_at TEXT, ends_at TEXT, show_on_site INTEGER DEFAULT 1, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS vendors(id INTEGER PRIMARY KEY, name TEXT, service_type TEXT, contact_person TEXT, phone TEXT, email TEXT, city TEXT, rating INTEGER DEFAULT 5, status TEXT DEFAULT 'active', notes TEXT, user_id INTEGER);
CREATE TABLE IF NOT EXISTS partners(id INTEGER PRIMARY KEY, name TEXT, type TEXT, contact_person TEXT, phone TEXT, email TEXT, referral_code TEXT UNIQUE, commission_pct INTEGER DEFAULT 10, status TEXT DEFAULT 'active', notes TEXT, user_id INTEGER);
CREATE TABLE IF NOT EXISTS inquiries(id INTEGER PRIMARY KEY, ref TEXT UNIQUE, name TEXT, phone TEXT, email TEXT, event_type TEXT, event_date TEXT, venue TEXT, message TEXT, source TEXT DEFAULT 'website', partner_id INTEGER, status TEXT DEFAULT 'new', assigned_to TEXT, notes TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY, ref TEXT UNIQUE, user_id INTEGER, name TEXT, phone TEXT, email TEXT, event_type TEXT, event_date TEXT, venue TEXT, guests INTEGER, items TEXT, subtotal INTEGER DEFAULT 0, discount_code TEXT, discount INTEGER DEFAULT 0, total INTEGER, paid INTEGER DEFAULT 0, status TEXT DEFAULT 'pending', stage INTEGER DEFAULT 0, vendor_id INTEGER, partner_id INTEGER, inquiry_id INTEGER, notes TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS timeline(id INTEGER PRIMARY KEY, booking_id INTEGER, stage INTEGER, title TEXT, note TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY, booking_id INTEGER, rp_order_id TEXT, rp_payment_id TEXT UNIQUE, amount INTEGER, status TEXT DEFAULT 'created', method TEXT, note TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS notifications(id INTEGER PRIMARY KEY, audience TEXT DEFAULT 'admin', user_id INTEGER, title TEXT, body TEXT, link TEXT, kind TEXT DEFAULT 'info', dedupe TEXT UNIQUE, read INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY, title TEXT, body TEXT, due_at TEXT, audience TEXT DEFAULT 'admin', user_id INTEGER, booking_id INTEGER, repeat TEXT DEFAULT 'none', status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS inventory(id INTEGER PRIMARY KEY, sku TEXT, name TEXT, category TEXT, unit TEXT DEFAULT 'pcs', total_qty INTEGER DEFAULT 0, min_qty INTEGER DEFAULT 0, unit_cost INTEGER, location TEXT, image TEXT, notes TEXT);
CREATE TABLE IF NOT EXISTS stock_moves(id INTEGER PRIMARY KEY, item_id INTEGER, type TEXT, qty INTEGER, total_delta INTEGER DEFAULT 0, out_delta INTEGER DEFAULT 0, booking_id INTEGER, user_id INTEGER, note TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS artists(id INTEGER PRIMARY KEY, name TEXT, art_type TEXT, phone TEXT, email TEXT, city TEXT, day_rate INTEGER, image TEXT, status TEXT DEFAULT 'active', notes TEXT);
CREATE TABLE IF NOT EXISTS artist_bookings(id INTEGER PRIMARY KEY, artist_id INTEGER, booking_id INTEGER, date TEXT, fee INTEGER, paid INTEGER DEFAULT 0, status TEXT DEFAULT 'confirmed', venue TEXT, time_slot TEXT, note TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS loads(booking_id INTEGER PRIMARY KEY, stage INTEGER DEFAULT 0, due_back TEXT);
CREATE TABLE IF NOT EXISTS load_events(id INTEGER PRIMARY KEY, booking_id INTEGER, stage INTEGER, by_name TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE UNIQUE INDEX IF NOT EXISTS ux_artist_day ON artist_bookings(artist_id,date) WHERE status<>'cancelled';
CREATE INDEX IF NOT EXISTS ix_book_user ON bookings(user_id); CREATE INDEX IF NOT EXISTS ix_book_phone ON bookings(phone); CREATE INDEX IF NOT EXISTS ix_inq_status ON inquiries(status);
`;

import { STAGES } from "./stages";
export { STAGES };

function open() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "crm.db"));
  db.exec("PRAGMA busy_timeout=15000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;");
  db.exec(SCHEMA);
  return db;
}
const g = globalThis;
// Opened on first use, so build workers that never query do not contend for the file.
export const getDb = () => (g.__crmdb ??= open());

const plain = (r) => (r ? { ...r } : r);
export const all = (sql, ...p) => getDb().prepare(sql).all(...p).map(plain);
export const get = (sql, ...p) => plain(getDb().prepare(sql).get(...p));
export const run = (sql, ...p) => getDb().prepare(sql).run(...p);
export const tx = (fn) => { const db = getDb(); db.exec("BEGIN IMMEDIATE"); try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; } };

export const hashPassword = (pw) => { const salt = randomBytes(16).toString("hex"); return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`; };
export function checkPassword(pw, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex"), b = scryptSync(String(pw), salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const slugify = (s) => String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const newRef = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${randomBytes(2).toString("hex").toUpperCase()}`;
export const setting = (k, d = "") => get("SELECT value FROM settings WHERE key=?", k)?.value ?? d;
export const setSetting = (k, v) => run("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", k, String(v));

export function notify({ audience = "admin", user_id = null, title, body = "", link = "", kind = "info", dedupe = null }) {
  try { run("INSERT INTO notifications(audience,user_id,title,body,link,kind,dedupe) VALUES(?,?,?,?,?,?,?)", audience, user_id, title, body, link, kind, dedupe); } catch { /* duplicate reminder */ }
}
