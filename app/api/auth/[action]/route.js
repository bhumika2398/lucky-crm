import { createSession, currentUser, destroySession, HOME } from "@/lib/auth";
import { checkPassword, get, hashPassword, run } from "@/lib/db";
import { ready } from "@/lib/store";

const bad = (error, status = 400) => Response.json({ error }, { status });
const tries = (globalThis.__tries ??= new Map());
function throttled(key) { const n = (tries.get(key) || []).filter((t) => Date.now() - t < 15 * 60e3); tries.set(key, n); return n.length >= 8; }

export async function POST(req, { params }) {
  await ready();
  const { action } = await params;
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();

  if (action === "login") {
    if (throttled(email)) return bad("Too many attempts. Try again in 15 minutes.", 429);
    const u = await get("SELECT * FROM users WHERE email=? AND active=1", email);
    if (!u || !checkPassword(b.password, u.password_hash)) { tries.get(email)?.push(Date.now()) ?? tries.set(email, [Date.now()]); return bad("Email or password is incorrect.", 401); }
    const as = String(b.as || "");
    if (as && !(as === "customer" ? ["customer", "partner"] : [as]).includes(u.role)) return bad(`This is not ${as === "admin" ? "an admin" : `a ${as}`} account. Choose the right tab above.`, 403);
    await createSession(u.id);
    return Response.json({ to: u.must_change ? "/crm/password" : HOME[u.role] || "/" });
  }
  if (action === "register") {
    const phone = String(b.phone || "").replace(/[^\d+]/g, "");
    if (!b.name?.trim() || !/^\S+@\S+\.\S+$/.test(email) || phone.replace(/\D/g, "").length < 10) return bad("Enter your name, a valid email and phone number.");
    if (String(b.password || "").length < 8) return bad("Password must be at least 8 characters.");
    if (await get("SELECT id FROM users WHERE email=?", email)) return bad("An account with this email already exists.");
    const r = await run("INSERT INTO users(name,email,phone,role,password_hash) VALUES(?,?,?, 'customer', ?)", String(b.name).trim().slice(0, 100), email, phone, hashPassword(b.password));
    const uid = Number(r.lastInsertRowid);
    await run("UPDATE bookings SET user_id=? WHERE user_id IS NULL AND (email=? OR phone=?)", uid, email, phone); // claim earlier guest bookings
    await createSession(uid);
    return Response.json({ to: "/account" });
  }
  if (action === "logout") { await destroySession(); return Response.json({ to: "/" }); }
  if (action === "password") {
    const me = await currentUser();
    if (!me) return bad("Please sign in.", 401);
    const u = await get("SELECT * FROM users WHERE id=?", me.id);
    if (!checkPassword(b.current, u.password_hash)) return bad("Your current password is incorrect.");
    const n = String(b.next || "");
    if (n.length < 8 || !/[a-z]/i.test(n) || !/\d/.test(n)) return bad("New password needs 8+ characters with a letter and a number.");
    if (n === b.current) return bad("Choose a password different from the current one.");
    await run("UPDATE users SET password_hash=?,must_change=0 WHERE id=?", hashPassword(n), me.id);
    await run("DELETE FROM sessions WHERE user_id=?", me.id); // sign out other devices
    await createSession(me.id);
    return Response.json({ ok: true, to: HOME[me.role] });
  }
  return bad("Unknown action", 404);
}
