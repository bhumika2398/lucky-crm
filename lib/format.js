export const inr = (n) => (n == null ? "Quote" : `₹${Number(n).toLocaleString("en-IN")}`);
// Accepts "2027-01-20" or SQLite's "2027-01-20 10:30:00" (UTC).
export const fmtDate = (s) => {
  if (!s) return "—";
  const str = String(s);
  const d = new Date(str.length <= 10 ? str : str.replace(" ", "T") + (str.includes("T") && /[zZ+]/.test(str) ? "" : "Z"));
  return isNaN(d) ? "—" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
