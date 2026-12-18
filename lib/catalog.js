// Client-safe helpers. The catalogue itself lives in the CRM database (see lib/store.js).
export const money = (n) => (n == null ? "Quote on request" : `₹${Number(n).toLocaleString("en-IN")}`);

// Adds lookup helpers to plain catalogue data. Works on server and client.
export function withHelpers(data) {
  const all = new Map([...data.services, ...data.packages, ...data.addons, ...(data.activities || [])].map((i) => [i.id, i]));
  const findItem = (id) => all.get(id);
  // lines: [{ id, qty }]. total is null if anything still needs a quote.
  function summarise(lines) {
    const items = lines.flatMap((line) => {
      const item = findItem(line.id);
      const qty = Math.min(999, Math.max(1, Math.floor(Number(line.qty)) || 1));
      return item ? [{ ...item, qty, note: String(line.note || "").slice(0, 200) }] : [];
    });
    const priced = items.filter((i) => i.price != null);
    const subtotal = priced.reduce((sum, i) => sum + i.price * i.qty, 0);
    return { items, subtotal, total: items.length && priced.length === items.length ? subtotal : null };
  }
  return { ...data, findItem, summarise };
}
