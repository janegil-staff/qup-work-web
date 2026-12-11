// src/lib/format.js
// Money, quantities and dates for the pages. Money comes from the API in øre.

const LOCALE = { nb: "nb-NO", en: "en-GB" };
export const localeFor = (lang) => LOCALE[lang] ?? LOCALE.nb;

/** 123450 → "1 234,50" (nb) or "1,234.50" (en). */
export function formatMoney(ore, lang = "nb") {
  const negative = ore < 0;
  const abs = Math.abs(Math.round(ore));
  const kroner = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : " ");
  const text = `${kroner}${lang === "en" ? "." : ","}${String(abs % 100).padStart(2, "0")}`;
  return negative ? `-${text}` : text;
}

/** With the currency: "1 234,50 kr" or "NOK 1,234.50". */
export const kr = (ore, lang = "nb") => (lang === "en" ? `NOK ${formatMoney(ore, "en")}` : `${formatMoney(ore)} kr`);

export const formatQuantity = (q, lang = "nb") => {
  const text = String(Math.round(q * 100) / 100);
  return lang === "en" ? text : text.replace(".", ",");
};

/** A date in Norwegian time: "21.01.2027" / "21/01/2027". */
export const formatDate = (iso, lang = "nb") =>
  iso ? new Intl.DateTimeFormat(localeFor(lang), { timeZone: "Europe/Oslo", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso)) : "";

/** "86011117947" → "8601 11 17947". */
export const formatAccount = (n) => (n ? `${n.slice(0, 4)} ${n.slice(4, 6)} ${n.slice(6)}` : "");

/** "923609016" → "923 609 016". */
export const formatOrgNumber = (n) => (n ? `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}` : "");

/** Fills {name} in a text. */
export const fill = (text, vars = {}) => String(text).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));

/** The net amount of an invoice or quote line, in øre. */
export const lineNet = (line) => Math.round(line.quantity * line.unitPrice);
