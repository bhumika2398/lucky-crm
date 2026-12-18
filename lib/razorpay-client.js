// Browser helper: opens Razorpay Checkout for an order created by our server, then verifies it server-side.
function load() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = resolve; s.onerror = () => reject(new Error("Could not load the payment window.")); document.body.appendChild(s);
  });
}
export async function openRazorpay(order, customer, { onDone, onMsg }) {
  await load();
  const c = new window.Razorpay({
    key: order.key, order_id: order.orderId, amount: order.amount, currency: "INR", name: "Oneclickbylucky",
    prefill: { name: customer.name, contact: customer.phone, email: customer.email }, theme: { color: "#470105" },
    modal: { ondismiss: () => onMsg("Payment was not completed. You can try again any time.") },
    handler: async (resp) => {
      try {
        const res = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error);
        d.status === "paid" ? onDone() : onMsg(`Payment is pending. Keep this reference: ${resp.razorpay_payment_id}`);
      } catch (e) { onMsg(`${e.message || "Could not confirm."} Do not pay again. Contact us with reference ${resp.razorpay_payment_id}.`); }
    },
  });
  c.on("payment.failed", () => onMsg("Payment failed. You can try again."));
  c.open();
}
