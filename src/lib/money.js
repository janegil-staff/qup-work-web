// src/lib/money.js
// Typing money and amounts in forms, and totals that match the API's to the øre.
// Money is in øre (1 234,50 kr is 123450). Plain JS, so the browser and the tests can use it.

export const VAT_RATES = [25, 15, 12, 0];

/** "1 234,50", "1234.5", "-200" → øre; "" or nonsense → null. At most two decimals. */
export function parseKr(text) {
  const s = String(text ?? "").replace(/[\s ]/g, "").replace(/kr$/i, "");
  if (!s) return null;
  // one decimal mark at most; a comma or a point
  const m = s.match(/^(-?)(\d+)(?:[.,](\d{1,2}))?$/);
  if (!m) return null;
  const ore = Number(m[2]) * 100 + Number((m[3] ?? "").padEnd(2, "0"));
  return m[1] ? -ore : ore;
}

/** "1,5" or "1.5" → 1.5; at most two decimals; "" → null. */
export function parseQuantity(text) {
  const s = String(text ?? "").replace(/\s/g, "").replace(",", ".");
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) return null;
  return Number(s);
}

/** øre → what to show in a form field: 123450 → "1234,50" (nb) or "1234.50" (en); whole kroner without decimals. */
export function krInput(ore, lang = "nb") {
  if (ore === null || ore === undefined || Number.isNaN(ore)) return "";
  const neg = ore < 0;
  const abs = Math.abs(ore);
  const whole = Math.floor(abs / 100);
  const cents = abs % 100;
  const text = cents ? `${whole}${lang === "en" ? "." : ","}${String(cents).padStart(2, "0")}` : String(whole);
  return neg ? `-${text}` : text;
}

/** A quantity for a form field: 1.5 → "1,5" (nb). */
export const quantityInput = (q, lang = "nb") => (q === null || q === undefined ? "" : lang === "en" ? String(q) : String(q).replace(".", ","));

const lineNet = (line) => Math.round(line.quantity * line.unitPrice);

/** The API's totals: VAT rounded per rate. { net, vat, gross, byRate: [{ rate, base, vat }] } */
export function totals(lines) {
  const byRate = new Map();
  for (const l of lines) byRate.set(l.vatRate, (byRate.get(l.vatRate) ?? 0) + lineNet(l));
  const rates = [...byRate].sort((a, b) => b[0] - a[0]).map(([rate, base]) => ({ rate, base, vat: Math.round((base * rate) / 100) }));
  const net = rates.reduce((s, r) => s + r.base, 0);
  const vat = rates.reduce((s, r) => s + r.vat, 0);
  return { net, vat, gross: net + vat, byRate: rates };
}

/**
 * The rows of the line editor (text as typed) → lines for the API, or the problems.
 * Empty rows are left out. Returns { lines, bad: [row indexes] }.
 */
export function rowsToLines(rows) {
  const lines = [];
  const bad = [];
  rows.forEach((r, i) => {
    const empty = !String(r.description ?? "").trim() && !String(r.price ?? "").trim();
    if (empty) return;
    const quantity = parseQuantity(r.quantity === "" || r.quantity === undefined ? "1" : r.quantity);
    const unitPrice = parseKr(r.price);
    const vatRate = Number(r.vatRate);
    if (!String(r.description ?? "").trim() || quantity === null || unitPrice === null || !VAT_RATES.includes(vatRate)) {
      bad.push(i);
      return;
    }
    lines.push({ description: String(r.description).trim().slice(0, 300), quantity, ...(String(r.unit ?? "").trim() ? { unit: String(r.unit).trim().slice(0, 20) } : {}), unitPrice, vatRate });
  });
  return { lines, bad };
}

/** Lines from the API → rows for the editor. */
export const linesToRows = (lines, lang = "nb") =>
  (lines ?? []).map((l) => ({ description: l.description, quantity: quantityInput(l.quantity, lang), unit: l.unit ?? "", price: krInput(l.unitPrice, lang), vatRate: String(l.vatRate ?? 25) }));
