// Server only. Secrets come from .env.local and never reach the browser.
import { createHmac, timingSafeEqual } from "node:crypto";

export function razorpay() {
  const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret, PAYMENTS_ENABLED } = process.env;
  if (PAYMENTS_ENABLED !== "true" || !key || !secret) return null;
  const auth = "Basic " + Buffer.from(`${key}:${secret}`).toString("base64");
  return {
    key, secret,
    async api(path, body) {
      const res = await fetch(`https://api.razorpay.com/v1/${path}`, { method: body ? "POST" : "GET", headers: { Authorization: auth, "Content-Type": "application/json" }, body: body && JSON.stringify(body), cache: "no-store" });
      if (!res.ok) throw new Error(`Razorpay ${res.status}`);
      return res.json();
    },
  };
}

export function safeEqualHex(expected, given) {
  const a = Buffer.from(expected), b = Buffer.from(String(given || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}
export const hmac = (secret, text) => createHmac("sha256", secret).update(text).digest("hex");
