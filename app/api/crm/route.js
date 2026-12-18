import { revalidatePath } from "next/cache";
import { updateLoad, moveStock, bookArtist, updateArtistDay, removeArtistDay } from "@/lib/ops";
import { apiUser } from "@/lib/auth";
import { each, all, get, run, notify, STAGES, hashPassword } from "@/lib/db";
import { createReminder, dispatchReminders, liveTick, makeBooking } from "@/lib/crm";
import { createInquiry, inquiryToBooking, recordPayment, runReminders, setStage, createPaymentOrder } from "@/lib/crm";
import { INQUIRY_STATUSES, BOOKING_STATUSES } from "@/lib/resources";

const J = (o, status = 200) => Response.json(o, { status });
const deny = () => J({ error: "Not allowed" }, 403);
const myNotifs = async (u) => await all("SELECT * FROM notifications WHERE (audience='admin' AND ?='admin') OR user_id=? ORDER BY id DESC LIMIT 40", u.role, u.id);

// Polled by the notification bell for near-live updates.
export async function GET() {
  const u = await apiUser();
  if (!u) return J({ error: "Sign in" }, 401);
  await liveTick();
  const list = await myNotifs(u);
  return J({ unread: list.filter((n) => !n.read).length, list });
}

export async function POST(req) {
  const u = await apiUser();
  if (!u) return J({ error: "Sign in" }, 401);
  const b = await req.json().catch(() => ({}));
  const admin = u.role === "admin";
  try {
    switch (b.action) {
      case "notif.read": await run("UPDATE notifications SET read=1 WHERE id=? AND (user_id=? OR (audience='admin' AND ?='admin'))", b.id, u.id, u.role); return J({ ok: true });
      case "notif.readAll": await run("UPDATE notifications SET read=1 WHERE user_id=? OR (audience='admin' AND ?='admin')", u.id, u.role); return J({ ok: true });
      case "notif.delete": await run("DELETE FROM notifications WHERE id=? AND (user_id=? OR (audience='admin' AND ?='admin'))", b.id, u.id, u.role); return J({ ok: true });
      case "notif.clearRead": await run("DELETE FROM notifications WHERE read=1 AND (user_id=? OR (audience='admin' AND ?='admin'))", u.id, u.role); return J({ ok: true });
      case "reminder.create": if (!admin) return deny(); await createReminder(b); return J({ ok: true });
      case "reminder.delete": if (!admin) return deny(); await run("DELETE FROM reminders WHERE id=?", b.id); return J({ ok: true });
      case "reminder.sendNow": { if (!admin) return deny(); await run("UPDATE reminders SET due_at=? WHERE id=?", "2000-01-01T00:00", b.id); await dispatchReminders(); return J({ ok: true }); }
      case "inquiry.create": if (!admin) return deny(); return J({ ref: await createInquiry({ ...b, source: "manual" }) });
      case "booking.create": {
        if (!admin) return deny();
        if (!String(b.name || "").trim() || String(b.phone || "").replace(/\D/g, "").length < 10) return J({ error: "Enter the customer name and a 10-digit phone." }, 400);
        const k = await makeBooking(b, Array.isArray(b.lines) ? b.lines : [], b.code); return J({ id: k.id });
      }
      case "payment.markPaid": {
        if (!admin) return deny();
        const k = await get("SELECT * FROM bookings WHERE id=?", b.id); if (!k || k.total == null) return J({ error: "Set the booking total first." }, 400);
        if (k.total - k.paid <= 0) return J({ ok: true });
        await recordPayment(k.id, { amount: k.total - k.paid, method: b.method || "manual", note: "Marked paid by admin" }); return J({ ok: true });
      }
      case "user.create": {
        if (!admin) return deny();
        const email = String(b.email || "").trim().toLowerCase(), role = ["admin", "staff", "vendor", "partner", "customer"].includes(b.role) ? b.role : "customer";
        if (!String(b.name || "").trim() || !/^\S+@\S+\.\S+$/.test(email)) return J({ error: "Enter a name and a valid email." }, 400);
        if (String(b.password || "").length < 8) return J({ error: "Password must be at least 8 characters." }, 400);
        if (await get("SELECT id FROM users WHERE email=?", email)) return J({ error: "That email already has an account." }, 400);
        await run("INSERT INTO users(name,email,phone,role,password_hash) VALUES(?,?,?,?,?)", String(b.name).trim(), email, String(b.phone || ""), role, hashPassword(b.password)); return J({ ok: true });
      }
      case "user.role": {
        if (!admin) return deny();
        const t = await get("SELECT * FROM users WHERE id=?", b.id); if (!t) return J({ error: "Not found" }, 404);
        if (!["admin", "staff", "vendor", "partner", "customer"].includes(b.role)) return J({ error: "Bad role" }, 400);
        if (t.id === u.id && b.role !== "admin") return J({ error: "You cannot remove your own admin access." }, 400);
        await run("UPDATE users SET role=? WHERE id=?", b.role, t.id); return J({ ok: true });
      }
      case "user.reset": { if (!admin) return deny(); if (String(b.password || "").length < 8) return J({ error: "Password must be at least 8 characters." }, 400); await run("UPDATE users SET password_hash=? WHERE id=?", hashPassword(b.password), b.id); await run("DELETE FROM sessions WHERE user_id=?", b.id); return J({ ok: true }); }
      case "user.toggle": { if (!admin) return deny(); if (b.id === u.id) return J({ error: "You cannot deactivate yourself." }, 400); await run("UPDATE users SET active=1-active WHERE id=?", b.id); await run("DELETE FROM sessions WHERE user_id=?", b.id); return J({ ok: true }); }
      case "user.delete": { if (!admin) return deny(); if (b.id === u.id) return J({ error: "You cannot delete your own account." }, 400); await run("DELETE FROM sessions WHERE user_id=?", b.id); await run("DELETE FROM users WHERE id=?", b.id); return J({ ok: true }); }
      case "reorder": { // move an item up/down within a sortable resource
        if (!admin) return deny();
        const tbl = { categories: "categories", gallery: "gallery", faqs: "faqs" }[b.res]; if (!tbl) return J({ error: "Not sortable" }, 400);
        const rows = await all(`SELECT id FROM ${tbl} ORDER BY sort,id`); const i = rows.findIndex((r) => r.id === b.id), j = i + (b.dir === "up" ? -1 : 1);
        if (i < 0 || j < 0 || j >= rows.length) return J({ ok: true });
        [rows[i], rows[j]] = [rows[j], rows[i]]; await each(rows, async (r, n) => await run(`UPDATE ${tbl} SET sort=? WHERE id=?`, n, r.id)); return J({ ok: true });
      }
      case "stock.move": if (!admin && u.role !== "staff") return deny(); await moveStock(u, b); return J({ ok: true });
      case "load.update": if (!admin && u.role !== "staff") return deny(); await updateLoad(u, b); return J({ ok: true });
      case "artist.book": if (!admin) return deny(); await bookArtist(b); return J({ ok: true });
      case "artist.day": if (!admin) return deny(); await updateArtistDay(b); return J({ ok: true });
      case "artist.unbook": if (!admin) return deny(); await removeArtistDay(b.id); return J({ ok: true });
      case "reminders.run": if (!admin) return deny(); await runReminders(); return J({ ok: true });
      case "notif.create": { // manual reminder / announcement
        if (!admin) return deny();
        const title = String(b.title || "").trim().slice(0, 120); if (!title) return J({ error: "Title is required" }, 400);
        if (b.to === "admin") await notify({ title, body: String(b.body || "").slice(0, 400), kind: "reminder" });
        else for (const r of await all("SELECT id FROM users WHERE active=1 AND (?='all' OR role=?)", b.to, b.to)) await notify({ audience: "user", user_id: r.id, title, body: String(b.body || "").slice(0, 400), kind: "announcement" });
        return J({ ok: true });
      }
      case "inquiry.update": {
        if (!admin) return deny();
        if (b.status && !INQUIRY_STATUSES.some(([k]) => k === b.status)) return J({ error: "Bad status" }, 400);
        const q = await get("SELECT * FROM inquiries WHERE id=?", b.id); if (!q) return J({ error: "Not found" }, 404);
        await run("UPDATE inquiries SET status=?,assigned_to=?,notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?", b.status ?? q.status, b.assigned_to ?? q.assigned_to, b.notes ?? q.notes, b.id);
        return J({ ok: true });
      }
      case "inquiry.delete": if (!admin) return deny(); await run("DELETE FROM inquiries WHERE id=?", b.id); return J({ ok: true });
      case "inquiry.toBooking": if (!admin) return deny(); { const bk = await inquiryToBooking(b.id); return J({ id: bk.id }); }
      case "booking.update": {
        if (!admin) return deny();
        const k = await get("SELECT * FROM bookings WHERE id=?", b.id); if (!k) return J({ error: "Not found" }, 404);
        if (b.status && !BOOKING_STATUSES.includes(b.status)) return J({ error: "Bad status" }, 400);
        const num = (v, d) => (v === "" || v == null ? d : Math.max(0, Math.round(Number(v))) || 0);
        const total = "total" in b ? (b.total === "" || b.total == null ? null : num(b.total, 0)) : k.total;
        await run("UPDATE bookings SET status=?,vendor_id=?,partner_id=?,event_date=?,venue=?,notes=?,total=? WHERE id=?", b.status ?? k.status, "vendor_id" in b ? b.vendor_id || null : k.vendor_id, "partner_id" in b ? b.partner_id || null : k.partner_id, b.event_date ?? k.event_date, b.venue ?? k.venue, b.notes ?? k.notes, total, b.id);
        if ("vendor_id" in b && b.vendor_id && b.vendor_id !== k.vendor_id) { const v = await get("SELECT * FROM vendors WHERE id=?", b.vendor_id); if (v?.user_id) await notify({ audience: "user", user_id: v.user_id, title: `New job: ${k.ref}`, body: `${k.event_type || "Event"} on ${k.event_date || "date TBC"}`, link: "/vendor", kind: "job" }); }
        if (b.status === "cancelled" && k.status !== "cancelled") await run("UPDATE artist_bookings SET status='cancelled' WHERE booking_id=? AND status<>'completed'", b.id);
        if (b.status === "cancelled" && k.status !== "cancelled") await run("INSERT INTO timeline(booking_id,stage,title,note) VALUES(?,?,?,?)", b.id, k.stage, "Cancelled", "This booking was cancelled.");
        return J({ ok: true });
      }
      case "booking.stage": if (!admin) return deny(); await setStage(b.id, b.stage, b.note); return J({ ok: true });
      case "booking.payment": if (!admin) return deny(); await recordPayment(b.id, { amount: b.amount, method: b.method || "cash", note: b.note || "" }); return J({ ok: true });
      case "booking.delete": if (!admin) return deny(); if (await get("SELECT 1 x FROM stock_moves WHERE booking_id=? GROUP BY item_id HAVING SUM(out_delta)>0", b.id)) return J({ error: "Return the items issued to this booking before deleting it." }, 400); await run("DELETE FROM artist_bookings WHERE booking_id=?", b.id); await run("DELETE FROM timeline WHERE booking_id=?", b.id); await run("DELETE FROM payments WHERE booking_id=?", b.id); await run("DELETE FROM bookings WHERE id=?", b.id); return J({ ok: true });
      case "booking.payOnline": { // customer pays advance/balance on an existing booking
        const k = await get("SELECT * FROM bookings WHERE id=?", b.id);
        if (!k || (!admin && k.user_id !== u.id)) return deny();
        return J(await createPaymentOrder(k, b.mode === "full" ? "full" : "advance"));
      }
      case "job.respond": { // vendor accepts / declines
        const k = await get("SELECT b.*,v.id vid FROM bookings b JOIN vendors v ON v.id=b.vendor_id WHERE b.id=? AND v.user_id=?", b.id, u.id); if (!k) return deny();
        await run("INSERT INTO timeline(booking_id,stage,title,note) VALUES(?,?,?,?)", k.id, k.stage, b.accept ? "Vendor accepted" : "Vendor declined", `${u.name || "Vendor"}: ${String(b.note || "").slice(0, 300)}`);
        await notify({ title: `Vendor ${b.accept ? "accepted" : "declined"} ${k.ref}`, body: String(b.note || ""), link: `/admin/bookings/${k.id}`, kind: "job" });
        if (!b.accept) await run("UPDATE bookings SET vendor_id=NULL WHERE id=?", k.id);
        return J({ ok: true });
      }
      case "job.update": { // vendor moves their job through setup / event day / done
        const k = await get("SELECT b.* FROM bookings b JOIN vendors v ON v.id=b.vendor_id WHERE b.id=? AND v.user_id=?", b.id, u.id); if (!k) return deny();
        const st = Number(b.stage);
        if (![4, 5].includes(st) || st < k.stage) return J({ error: "Vendors can mark Setup in progress or Event day." }, 400);
        await setStage(k.id, st, b.note || ""); return J({ ok: true });
      }
      case "lead.create": { // tie-up partner submits a lead
        if (u.role !== "partner" && !admin) return deny();
        const p = await get("SELECT id FROM partners WHERE user_id=?", u.id);
        return J({ ref: await createInquiry({ ...b, source: "partner" }, p?.id ?? null) });
      }
      default: return J({ error: "Unknown action" }, 400);
    }
  } catch (e) { return J({ error: e.message || "Failed" }, e.status || 500); }
  finally { try { revalidatePath("/admin"); } catch {} void STAGES; }
}
