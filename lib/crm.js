// Server only. All business rules for inquiries, bookings, discounts, payments, tracking and reminders.
import { overdueAlerts } from "./ops";
import { all, get, run, tx, newRef, notify, setting, STAGES } from "./db";
import { getCatalog, ready } from "./store";
import { money } from "./catalog";
import { razorpay } from "./razorpay";

const clean = (v, n = 300) => String(v ?? "").trim().slice(0, n);
const today = () => new Date().toISOString().slice(0, 10);
const err = (m, status = 400) => Object.assign(new Error(m), { status });

// ---------- discounts ----------
export async function applyDiscount(code, subtotal) {
  code = clean(code, 40).toUpperCase();
  if (!code) return { amount: 0 };
  const d = await get("SELECT * FROM discounts WHERE code=? AND active=1", code);
  if (!d) return { error: "That code is not valid." };
  const t = today();
  if (d.starts_at && d.starts_at > t) return { error: "That code is not active yet." };
  if (d.ends_at && d.ends_at < t) return { error: "That code has expired." };
  if (d.usage_limit && d.used >= d.usage_limit) return { error: "That code has been fully used." };
  if (subtotal == null) return { error: "Discounts apply once every item is priced. We will apply it in your quote.", pending: true, code };
  if (d.min_amount && subtotal < d.min_amount) return { error: `Spend ${money(d.min_amount)} or more to use this code.` };
  let amount = d.kind === "percent" ? Math.round((subtotal * d.value) / 100) : d.value;
  if (d.kind === "percent" && d.max_discount) amount = Math.min(amount, d.max_discount);
  return { amount: Math.min(amount, subtotal), code, title: d.title };
}

// ---------- inquiries ----------
export async function createInquiry(i, partnerId = null) {
  await ready();
  const name = clean(i.name, 100), phone = clean(i.phone, 20).replace(/[^\d+]/g, "");
  if (!name || phone.replace(/\D/g, "").length < 10) throw err("Please enter your name and a valid phone number.");
  const ref = newRef("INQ");
  await run("INSERT INTO inquiries(ref,name,phone,email,event_type,event_date,venue,message,source,partner_id) VALUES(?,?,?,?,?,?,?,?,?,?)",
    ref, name, phone, clean(i.email, 120), clean(i.event_type, 80), clean(i.event_date, 20), clean(i.venue, 200), clean(i.message, 2000), clean(i.source, 30) || "website", partnerId);
  await notify({ title: `New inquiry from ${name}`, body: `${clean(i.event_type) || "Event"} · ${clean(i.event_date) || "date open"} · ${phone}`, link: "/admin/inquiries", kind: "inquiry" });
  return ref;
}

export async function inquiryToBooking(id) {
  const q = await get("SELECT * FROM inquiries WHERE id=?", id);
  if (!q) throw err("Inquiry not found", 404);
  const b = await makeBooking({ name: q.name, phone: q.phone, email: q.email, event_type: q.event_type, event_date: q.event_date, venue: q.venue, notes: q.message }, [], "", { partnerId: q.partner_id, inquiryId: q.id });
  await run("UPDATE inquiries SET status='responded',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='new'", id);
  return b;
}

// ---------- bookings ----------
async function userFor(email, phone) {
  return await get("SELECT id FROM users WHERE role='customer' AND (email=? AND email<>'' OR phone=? AND phone<>'')", clean(email, 120).toLowerCase(), clean(phone, 20));
}

export async function makeBooking(c, lines, code, { userId = null, partnerId = null, inquiryId = null } = {}) {
  await ready();
  const cat = await getCatalog();
  const { items, subtotal, total } = cat.summarise(lines || []);
  const disc = await applyDiscount(code, total);
  const discount = disc.amount || 0;
  const final = total == null ? null : total - discount;
  const ref = newRef("BK");
  const uid = userId || (await userFor(c.email, c.phone))?.id || null;
  const snap = JSON.stringify(items.map((i) => ({ id: i.id, name: i.name, kind: i.kind, qty: i.qty, price: i.price, note: i.note })));
  const id = await tx(async () => {
    const r = await run("INSERT INTO bookings(ref,user_id,name,phone,email,event_type,event_date,venue,guests,items,subtotal,discount_code,discount,total,partner_id,inquiry_id,notes) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      ref, uid, clean(c.name, 100), clean(c.phone, 20), clean(c.email, 120), clean(c.event_type, 80), clean(c.event_date, 20), clean(c.venue, 200), Number(c.guests) || null, snap, subtotal, disc.code && !disc.error ? disc.code : "", discount, final, partnerId, inquiryId, clean(c.notes, 2000));
    const bid = Number(r.lastInsertRowid);
    await run("INSERT INTO timeline(booking_id,stage,title,note) VALUES(?,?,?,?)", bid, 0, STAGES[0], "We have received your request.");
    if (discount && disc.code) await run("UPDATE discounts SET used=used+1 WHERE code=?", disc.code);
    return bid;
  });
  await notify({ title: `New booking ${ref}`, body: `${clean(c.name)} · ${final == null ? "needs quote" : money(final)}`, link: `/admin/bookings/${id}`, kind: "booking" });
  if (uid) await notify({ audience: "user", user_id: uid, title: "Booking received", body: `Reference ${ref}. Track it any time from your account.`, link: `/account/bookings/${id}`, kind: "booking" });
  return await get("SELECT * FROM bookings WHERE id=?", id);
}

export async function setStage(id, stage, note = "") {
  const b = await get("SELECT * FROM bookings WHERE id=?", id);
  if (!b) throw err("Booking not found", 404);
  stage = Math.max(0, Math.min(STAGES.length - 1, Number(stage)));
  const status = stage === STAGES.length - 1 ? "completed" : stage >= 1 && b.status === "pending" ? "confirmed" : b.status;
  await run("UPDATE bookings SET stage=?,status=? WHERE id=?", stage, status, id);
  await run("INSERT INTO timeline(booking_id,stage,title,note) VALUES(?,?,?,?)", id, stage, STAGES[stage], clean(note, 500));
  const uid = b.user_id || (await userFor(b.email, b.phone))?.id;
  if (uid) await notify({ audience: "user", user_id: uid, title: `${STAGES[stage]} · ${b.ref}`, body: clean(note, 200) || "Your booking has a new update.", link: `/account/bookings/${id}`, kind: "tracking" });
}

export async function recordPayment(bookingId, { amount, rpOrder = null, rpPayment = null, method = "razorpay", note = "" }) {
  amount = Math.round(Number(amount));
  const b = await get("SELECT * FROM bookings WHERE id=?", bookingId);
  if (!b || !(amount > 0)) throw err("Invalid payment");
  if (rpPayment && await get("SELECT id FROM payments WHERE rp_payment_id=? AND status='paid'", rpPayment)) return b; // already counted (verify + webhook)
  await tx(async () => {
    const ex = rpOrder && await get("SELECT id FROM payments WHERE rp_order_id=? AND rp_payment_id IS NULL", rpOrder);
    if (ex) await run("UPDATE payments SET rp_payment_id=?,status='paid',method=?,amount=? WHERE id=?", rpPayment, method, amount, ex.id);
    else await run("INSERT INTO payments(booking_id,rp_order_id,rp_payment_id,amount,status,method,note) VALUES(?,?,?,?,'paid',?,?)", bookingId, rpOrder, rpPayment, amount, method, note);
    await run("UPDATE bookings SET paid=paid+? WHERE id=?", amount, bookingId);
  });
  await notify({ title: `Payment ${money(amount)} · ${b.ref}`, body: `${b.name} paid via ${method}`, link: `/admin/bookings/${bookingId}`, kind: "payment" });
  if (b.stage < 2) await setStage(bookingId, 2, `Payment of ${money(amount)} received. Thank you!`);
  else {
    const uid = b.user_id || (await userFor(b.email, b.phone))?.id;
    if (uid) await notify({ audience: "user", user_id: uid, title: "Payment received", body: `${money(amount)} for ${b.ref}`, link: `/account/bookings/${bookingId}`, kind: "payment" });
  }
  return await get("SELECT * FROM bookings WHERE id=?", bookingId);
}

export const advanceDue = async (total) => Math.max(1, Math.round((total * Number(await setting("advance_percent", "30"))) / 100));

export async function createPaymentOrder(booking, mode = "advance") {
  const rp = razorpay();
  if (!rp) throw err("Online payment is not available yet.", 503);
  if (booking.total == null) throw err("Some items still need a quote.");
  const balance = booking.total - booking.paid;
  if (balance <= 0) throw err("This booking is fully paid.");
  const amount = mode === "full" ? balance : Math.min(balance, booking.paid ? balance : await advanceDue(booking.total));
  const order = await rp.api("orders", { amount: amount * 100, currency: "INR", receipt: booking.ref, notes: { booking: booking.ref, bookingId: String(booking.id) } });
  await run("INSERT INTO payments(booking_id,rp_order_id,amount,status) VALUES(?,?,?,'created')", booking.id, order.id, amount);
  return { key: rp.key, orderId: order.id, amount: order.amount };
}

// ---------- tracking ----------
export async function trackingFor(booking) {
  return {
    id: booking.id, ref: booking.ref, status: booking.status, stage: booking.stage, stages: STAGES, event_type: booking.event_type, event_date: booking.event_date, venue: booking.venue,
    total: booking.total, paid: booking.paid, discount: booking.discount, discount_code: booking.discount_code, items: JSON.parse(booking.items || "[]"),
    timeline: await all("SELECT stage,title,note,created_at FROM timeline WHERE booking_id=? ORDER BY id", booking.id),
  };
}

// ---------- reminders (idempotent; safe to call often) ----------
export async function runReminders() {
  await ready();
  const t = today(), in3 = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10), in7 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  for (const b of await all("SELECT * FROM bookings WHERE status IN ('confirmed','pending') AND event_date<>'' AND event_date>=? AND event_date<=?", t, in7)) {
    const uid = b.user_id || (await userFor(b.email, b.phone))?.id;
    if (b.event_date <= in3) {
      await notify({ title: `Event soon: ${b.name} on ${b.event_date}`, body: `${b.ref} · ${b.event_type || "Event"} at ${b.venue || "venue TBC"}`, link: `/admin/bookings/${b.id}`, kind: "reminder", dedupe: `evt3:${b.id}` });
      if (uid) await notify({ audience: "user", user_id: uid, title: "Your event is coming up", body: `${b.event_type || "Event"} on ${b.event_date}. We'll see you there!`, link: `/account/bookings/${b.id}`, kind: "reminder", dedupe: `evt3u:${b.id}` });
      if (b.vendor_id) { const v = await get("SELECT user_id FROM vendors WHERE id=?", b.vendor_id); if (v?.user_id) await notify({ audience: "user", user_id: v.user_id, title: `Job on ${b.event_date}`, body: `${b.ref} at ${b.venue || "venue TBC"}`, link: "/vendor", kind: "reminder", dedupe: `evt3v:${b.id}` }); }
    }
    if (b.total != null && b.paid < b.total) {
      await notify({ title: `Balance due ${money(b.total - b.paid)} · ${b.ref}`, body: `${b.name}, event on ${b.event_date}`, link: `/admin/bookings/${b.id}`, kind: "reminder", dedupe: `bal:${b.id}` });
      if (uid) await notify({ audience: "user", user_id: uid, title: "Balance payment due", body: `${money(b.total - b.paid)} for ${b.ref} before your event.`, link: `/account/bookings/${b.id}`, kind: "reminder", dedupe: `balu:${b.id}` });
    }
  }
  for (const q of await all("SELECT * FROM inquiries WHERE status='new' AND created_at<?", new Date(Date.now() - 2 * 36e5).toISOString().replace("T", " ").slice(0, 19)))
    await notify({ title: `Inquiry waiting: ${q.name}`, body: "New for over 2 hours. Reply on WhatsApp or call.", link: "/admin/inquiries", kind: "reminder", dedupe: `inq:${q.id}` });
  for (const d of await all("SELECT * FROM discounts WHERE active=1 AND ends_at<>'' AND ends_at>=? AND ends_at<=?", t, in3))
    await notify({ title: `Coupon ${d.code} expires ${d.ends_at}`, body: "Extend or retire this discount.", link: "/admin/discounts", kind: "reminder", dedupe: `disc:${d.id}:${d.ends_at}` });
}

// ---------- scheduled reminders (created by staff in the CRM) ----------
const pad = (n) => String(n).padStart(2, "0");
const localNow = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const addDays = (s, n) => { const d = new Date(s); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

// Delivers every reminder whose time has come. Called on each notification poll, so it is effectively live.
export async function dispatchReminders() {
  const now = localNow();
  for (const r of await all("SELECT * FROM reminders WHERE status='pending' AND due_at<=?", now)) {
    const link = r.booking_id ? `/admin/bookings/${r.booking_id}` : "/admin/notifications";
    const base = { title: `⏰ ${r.title}`, body: r.body || "", kind: "reminder" };
    if (r.audience === "admin") await notify({ ...base, link, dedupe: `rem:${r.id}:${r.due_at}` });
    else if (r.audience === "user" && r.user_id) await notify({ ...base, audience: "user", user_id: r.user_id, link: "", dedupe: `rem:${r.id}:${r.due_at}` });
    else for (const u of await all("SELECT id FROM users WHERE active=1 AND (?='all' OR role=?)", r.audience, r.audience)) await notify({ ...base, audience: "user", user_id: u.id, link: "", dedupe: `rem:${r.id}:${r.due_at}:${u.id}` });
    if (r.repeat === "none") await run("UPDATE reminders SET status='sent' WHERE id=?", r.id);
    else { let next = r.due_at; while (next <= now) next = addDays(next, r.repeat === "daily" ? 1 : 7); await run("UPDATE reminders SET due_at=? WHERE id=?", next, r.id); }
  }
}

let lastAuto = 0;
export async function liveTick() { await dispatchReminders(); if (Date.now() - lastAuto > 10 * 60e3) { lastAuto = Date.now(); await runReminders(); await overdueAlerts(); } }

export async function createReminder(b) {
  const title = clean(b.title, 120);
  if (!title || !b.due_at) throw err("Add a title and a date/time.");
  const audience = ["admin", "staff", "vendor", "partner", "customer", "all", "user"].includes(b.audience) ? b.audience : "admin";
  const repeat = ["none", "daily", "weekly"].includes(b.repeat) ? b.repeat : "none";
  await run("INSERT INTO reminders(title,body,due_at,audience,user_id,booking_id,repeat) VALUES(?,?,?,?,?,?,?)", title, clean(b.body, 400), clean(b.due_at, 16), audience, b.user_id || null, b.booking_id || null, repeat);
  if (clean(b.due_at, 16) <= localNow()) await dispatchReminders();
}
