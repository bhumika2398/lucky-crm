// Server only. Cookie sessions stored in the database; roles: admin, vendor, partner, customer.
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { get, run } from "./db";
import { ready } from "./store";

const COOKIE = "ocbl_session";
const DAYS = 14;
export const HOME = { admin: "/admin", staff: "/staff", vendor: "/vendor", partner: "/partner", customer: "/account" };

export async function createSession(userId) {
  const token = randomBytes(32).toString("hex");
  await run("INSERT INTO sessions(token,user_id,expires) VALUES(?,?,?)", token, userId, new Date(Date.now() + DAYS * 864e5).toISOString());
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
}
export async function destroySession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await run("DELETE FROM sessions WHERE token=?", t);
  jar.delete(COOKIE);
}
export async function currentUser() {
  await ready();
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const u = await get("SELECT u.id,u.name,u.email,u.phone,u.role,u.must_change FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>? AND u.active=1", t, new Date().toISOString());
  return u || null;
}
export async function requireUser(roles) {
  const u = await currentUser();
  if (!u) redirect("/crm-login");
  if (roles && !roles.includes(u.role)) redirect(HOME[u.role] || "/");
  return u;
}
// For API routes: returns the user or null.
export async function apiUser(roles) {
  const u = await currentUser();
  return u && (!roles || roles.includes(u.role)) ? u : null;
}
export const clearExpired = async () => await run("DELETE FROM sessions WHERE expires<?", new Date().toISOString());
