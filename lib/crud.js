// Server only. Generic, whitelisted CRUD driven by lib/resources.js.
import { all, get, run, slugify, newRef, hashPassword } from "./db";
import { resources } from "./resources";

const coerce = (f, v) => {
  if (f.t === "bool") return v ? 1 : 0;
  if (f.t === "number" || f.t === "money") { if (v === "" || v == null) return f.t === "number" && f.def != null ? f.def : null; const n = Math.round(Number(v)); return Number.isFinite(n) ? n : null; }
  v = v == null ? "" : String(v).trim().slice(0, 4000);
  return f.upper ? v.toUpperCase() : v;
};

export async function list(res, q = "") {
  const r = resources[res];
  let sql = `SELECT * FROM ${r.table}`; const p = [];
  if (q) { sql += " WHERE " + r.search.map((c) => `${c} LIKE ?`).join(" OR "); r.search.forEach(() => p.push(`%${q}%`)); }
  return await all(sql + ` ORDER BY ${r.sort || "id DESC"}`, ...p);
}

function prepare(r, input, existing) {
  const out = {}; const errors = [];
  for (const f of r.fields) {
    if (f.transient) continue;
    if (!(f.k in input) && existing) continue;
    let v = coerce(f, input[f.k] ?? (f.def ?? ""));
    if (f.req && (v === "" || v == null)) errors.push(`${f.l} is required`);
    if (f.t === "select" && v && !f.options.includes(v)) errors.push(`${f.l} is not valid`);
    out[f.k] = v;
  }
  if (errors.length) throw Object.assign(new Error(errors.join(". ")), { status: 400 });
  return out;
}

async function uniqueSlug(r, base, scope, selfId) {
  let s = base || "item", n = 1;
  while (await get(`SELECT id FROM ${r.table} WHERE slug=? ${scope ? `AND ${r.uniqueWith}=?` : ""} AND id<>?`, ...[s, ...(scope ? [scope] : []), selfId ?? -1])) s = `${base}-${++n}`;
  return s;
}

async function finish(r, d, selfId) {
  if (r.fields.some((f) => f.k === "slug")) d.slug = await uniqueSlug(r, slugify(d.slug || d[r.slugFrom] || ""), r.uniqueWith ? d[r.uniqueWith] : null, selfId);
  if (r.table === "partners" && !d.referral_code) d.referral_code = newRef("REF");
  return d;
}

export async function create(res, input) {
  const r = resources[res];
  const d = await finish(r, prepare(r, input), null);
  const keys = Object.keys(d);
  const info = await run(`INSERT INTO ${r.table}(${keys.join(",")}) VALUES(${keys.map(() => "?").join(",")})`, ...keys.map((k) => d[k]));
  const id = Number(info.lastInsertRowid);
  await linkLogin(r.table, await get(`SELECT * FROM ${r.table} WHERE id=?`, id), input.login_password);
  return await get(`SELECT * FROM ${r.table} WHERE id=?`, id);
}

export async function update(res, id, input) {
  const r = resources[res];
  const cur = await get(`SELECT * FROM ${r.table} WHERE id=?`, id);
  if (!cur) throw Object.assign(new Error("Not found"), { status: 404 });
  const d = prepare(r, input, cur);
  if (r.table === "inventory" && d.total_qty != null && d.total_qty !== cur.total_qty) {
    const out = (await get("SELECT COALESCE(SUM(out_delta),0) n FROM stock_moves WHERE item_id=?", cur.id)).n;
    if (d.total_qty < out) throw Object.assign(new Error(`${out} are out at events, so total stock cannot be lower than that.`), { status: 400 });
    await run("INSERT INTO stock_moves(item_id,type,qty,total_delta,note) VALUES(?,'adjust',?,?,'Stock count corrected')", cur.id, Math.abs(d.total_qty - cur.total_qty), d.total_qty - cur.total_qty);
  }
  if (r.fields.some((f) => f.k === "slug")) {
    // Category slugs are referenced by services, so they never change after creation.
    d.slug = r.table === "categories" ? cur.slug : await uniqueSlug(r, slugify(d.slug || cur.slug), r.uniqueWith ? (d[r.uniqueWith] ?? cur[r.uniqueWith]) : null, id);
  }
  if (r.table === "partners" && "referral_code" in d && !d.referral_code) d.referral_code = cur.referral_code;
  const keys = Object.keys(d);
  if (keys.length) await run(`UPDATE ${r.table} SET ${keys.map((k) => `${k}=?`).join(",")} WHERE id=?`, ...keys.map((k) => d[k]), id);
  await linkLogin(r.table, await get(`SELECT * FROM ${r.table} WHERE id=?`, id), input.login_password);
  return await get(`SELECT * FROM ${r.table} WHERE id=?`, id);
}

export async function copy(res, id) {
  const r = resources[res];
  const cur = await get(`SELECT * FROM ${r.table} WHERE id=?`, id);
  if (!cur) throw Object.assign(new Error("Not found"), { status: 404 });
  const input = Object.fromEntries(r.fields.map((f) => [f.k, cur[f.k]]));
  if (r.title in input) input[r.title] = `${input[r.title]} (copy)`;
  if ("slug" in input) input.slug = "";
  if ("referral_code" in input) input.referral_code = "";
  if ("code" in input) input.code = `${input.code}-COPY`;
  input.active = 0;
  return await create(res, input);
}

export async function remove(res, id) {
  if (res === "inventory") await run("DELETE FROM stock_moves WHERE item_id=?", id);
  if (res === "artists") await run("DELETE FROM artist_bookings WHERE artist_id=?", id);
  await run(`DELETE FROM ${resources[res].table} WHERE id=?`, id);
}

// The admin sets a password to create (or reset) a vendor/partner sign-in. Never auto-linked by email alone.
async function linkLogin(table, row, password) {
  if (!["vendors", "partners"].includes(table) || !row.email || !password) return;
  if (String(password).length < 8) throw Object.assign(new Error("Login password must be at least 8 characters."), { status: 400 });
  const role = table === "vendors" ? "vendor" : "partner";
  const email = row.email.toLowerCase();
  const u = await get("SELECT id,role FROM users WHERE email=?", email);
  if (u?.role === "admin") throw Object.assign(new Error("That email belongs to an admin account."), { status: 400 });
  let uid = u?.id;
  if (u) await run("UPDATE users SET role=?,password_hash=?,must_change=?,name=COALESCE(NULLIF(name,),?) WHERE id=?", role, hashPassword(password), process.env.NODE_ENV === "production" ? 1 : 0, row.name, u.id);
  else uid = Number((await run("INSERT INTO users(name,email,phone,role,password_hash,must_change) VALUES(?,?,?,?,?,?)", row.name, email, row.phone || "", role, hashPassword(password), process.env.NODE_ENV === "production" ? 1 : 0)).lastInsertRowid);
  await run(`UPDATE ${table} SET user_id=? WHERE id=?`, uid, row.id);
}
