// src/app/app/money-actions.js
// Server actions for quotes, invoices and settings. Each calls the API as the signed-in user,
// then sends the browser on, or returns { error } for the form to show.
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { attempt } from "@/lib/attempt";
import { getLang } from "@/lib/session";
import { parseKr, rowsToLines } from "@/lib/money";
import { osloToIso } from "@/lib/time";

const text = (form, name) => String(form.get(name) ?? "").trim();
const optional = (form, name) => text(form, name) || undefined;
const whole = (form, name, min, max) => {
  const n = Number(text(form, name));
  return text(form, name) && Number.isInteger(n) && n >= min && n <= max ? n : undefined;
};

/** The line editor's rows → lines, or a form error naming the bad rows. */
async function linesFrom(form, { required }) {
  let rows = [];
  try {
    rows = JSON.parse(String(form.get("rows") ?? "[]"));
  } catch {
    rows = [];
  }
  const { lines, bad } = rowsToLines(Array.isArray(rows) ? rows : []);
  if (bad.length || (required && !lines.length)) {
    const { t } = await getLang();
    return { problem: { error: bad.length ? t.office.lines.badRows : t.office.errors.NO_LINES, badRows: bad, values: Object.fromEntries(form) } };
  }
  return { lines };
}

/** Email options from the send form: { email, to? }. */
const emailFrom = (form) => {
  const email = form.get("email") === "on";
  const to = optional(form, "to");
  return email ? { email: true, ...(to ? { to } : {}) } : { email: false };
};

// ── Quotes ──

async function quoteBody(form) {
  const { lines, problem } = await linesFrom(form, { required: false });
  if (problem) return { problem };
  return { body: { title: text(form, "title"), description: text(form, "description"), note: text(form, "note"), validDays: whole(form, "validDays", 1, 365), lines } };
}

export async function createQuote(_prev, form) {
  const { body, problem } = await quoteBody(form);
  if (problem) return problem;
  const r = await attempt(form, (call) => call("/quotes", { method: "POST", body: { ...body, customer: text(form, "customer") } }));
  if (r.error) return r;
  redirect(`/app/quotes/${r.ok.quote.id}`);
}

export async function updateQuote(id, _prev, form) {
  const { body, problem } = await quoteBody(form);
  if (problem) return problem;
  const r = await attempt(form, (call) => call(`/quotes/${id}`, { method: "PATCH", body }));
  if (r.error) return r;
  redirect(`/app/quotes/${id}`);
}

export async function deleteQuote(id) {
  const r = await attempt(null, (call) => call(`/quotes/${id}`, { method: "DELETE" }));
  if (r.error) return r;
  revalidatePath("/app/quotes");
  redirect("/app/quotes");
}

export async function sendQuote(id, _prev, form) {
  const r = await attempt(form, (call) => call(`/quotes/${id}/send`, { method: "POST", body: emailFrom(form) }));
  if (r.error) return r;
  revalidatePath(`/app/quotes/${id}`);
  return { done: true };
}

export async function acceptQuote(id, _prev, form) {
  const r = await attempt(form, (call) => call(`/quotes/${id}/accept`, { method: "POST", body: { name: text(form, "name") } }));
  if (r.error) return r;
  revalidatePath(`/app/quotes/${id}`);
  return { done: true };
}

export async function declineQuote(id, _prev, form) {
  const reason = optional(form, "reason");
  const r = await attempt(form, (call) => call(`/quotes/${id}/decline`, { method: "POST", body: reason ? { reason } : {} }));
  if (r.error) return r;
  revalidatePath(`/app/quotes/${id}`);
  return { done: true };
}

/** An invoice draft with the accepted quote's lines (and the job from it, if any). */
export async function invoiceQuote(id) {
  const r = await attempt(null, async (call) => {
    const { quote } = await call(`/quotes/${id}`);
    return call("/invoices", { method: "POST", body: { customer: quote.customer.id, quote: id } });
  });
  if (r.error) return r;
  redirect(`/app/invoices/${r.ok.invoice.id}`);
}

// ── Invoices ──

export async function createInvoice(_prev, form) {
  const jobs = form.getAll("jobs").map(String).filter(Boolean);
  const quote = optional(form, "quote");
  const { lines, problem } = await linesFrom(form, { required: !jobs.length && !quote });
  if (problem) return { ...problem, values: { ...problem.values, jobs } };
  const body = {
    customer: text(form, "customer"),
    ...(jobs.length ? { jobs } : {}),
    ...(quote ? { quote } : {}),
    lines,
    ...(optional(form, "note") ? { note: text(form, "note") } : {}),
    ...(whole(form, "dueDays", 0, 120) !== undefined ? { dueDays: whole(form, "dueDays", 0, 120) } : {}),
  };
  const r = await attempt(form, (call) => call("/invoices", { method: "POST", body }));
  if (r.error) return r;
  redirect(`/app/invoices/${r.ok.invoice.id}`);
}

export async function updateInvoice(id, _prev, form) {
  const { lines, problem } = await linesFrom(form, { required: true });
  if (problem) return problem;
  const dueDays = whole(form, "dueDays", 0, 120);
  const r = await attempt(form, (call) => call(`/invoices/${id}`, { method: "PATCH", body: { lines, note: text(form, "note"), ...(dueDays !== undefined ? { dueDays } : {}) } }));
  if (r.error) return r;
  redirect(`/app/invoices/${id}`);
}

export async function deleteInvoice(id) {
  const r = await attempt(null, (call) => call(`/invoices/${id}`, { method: "DELETE" }));
  if (r.error) return r;
  revalidatePath("/app/invoices");
  redirect("/app/invoices");
}

export async function sendInvoice(id, _prev, form) {
  const r = await attempt(form, (call) => call(`/invoices/${id}/send`, { method: "POST", body: emailFrom(form) }));
  if (r.error) return r;
  revalidatePath(`/app/invoices/${id}`);
  return { done: true };
}

export async function remindInvoice(id) {
  const r = await attempt(null, (call) => call(`/invoices/${id}/remind`, { method: "POST", body: {} }));
  if (r.error) return r;
  revalidatePath(`/app/invoices/${id}`);
  return { reminded: r.ok.invoice.email?.to ?? "" };
}

export async function markInvoicePaid(id, _prev, form) {
  const day = text(form, "paidAt");
  const paidAt = /^\d{4}-\d{2}-\d{2}$/.test(day) ? osloToIso(`${day}T12:00`) : undefined;
  const r = await attempt(form, (call) => call(`/invoices/${id}/paid`, { method: "POST", body: { method: form.get("method") === "other" ? "other" : "bank", ...(paidAt ? { paidAt } : {}) } }));
  if (r.error) return r;
  revalidatePath(`/app/invoices/${id}`);
  return { done: true };
}

export async function creditInvoice(id, _prev, form) {
  const r = await attempt(form, (call) => call(`/invoices/${id}/credit`, { method: "POST", body: { reason: text(form, "reason"), email: form.get("email") === "on" } }));
  if (r.error) return r;
  redirect(`/app/invoices/${r.ok.credit.id}`);
}

// ── Settings ──

export async function updateCompany(_prev, form) {
  const orgNumber = text(form, "orgNumber").replace(/\s/g, "");
  const body = {
    name: text(form, "name"),
    ...(orgNumber ? { orgNumber } : {}),
    ...(optional(form, "email") ? { email: text(form, "email") } : {}),
    phone: text(form, "phone"),
    address: { street: text(form, "street"), postalCode: text(form, "postalCode"), city: text(form, "city") },
  };
  const r = await attempt(form, (call) => call("/company", { method: "PATCH", body }));
  if (r.error) return r;
  revalidatePath("/app", "layout");
  return { saved: true };
}

export async function updateInvoicing(_prev, form) {
  const rate = parseKr(text(form, "hourlyRate") || "0");
  const settings = {
    ...(optional(form, "bankAccount") ? { bankAccount: text(form, "bankAccount") } : {}),
    hourlyRate: rate !== null && rate >= 0 ? rate : 0,
    ...(whole(form, "paymentTermsDays", 0, 120) !== undefined ? { paymentTermsDays: whole(form, "paymentTermsDays", 0, 120) } : {}),
    vatRegistered: form.get("vatRegistered") === "on",
    useKid: form.get("useKid") === "on",
  };
  if (rate === null || rate < 0) {
    const { t } = await getLang();
    return { error: t.office.errors.BAD_AMOUNT, fields: ["hourlyRate"], values: Object.fromEntries(form) };
  }
  const r = await attempt(form, (call) => call("/company", { method: "PATCH", body: { invoiceSettings: settings } }));
  if (r.error) return r;
  revalidatePath("/app/settings");
  return { saved: true };
}

export async function updateProfile(_prev, form) {
  const r = await attempt(form, (call) => call("/me", { method: "PATCH", body: { name: text(form, "name"), phone: text(form, "phone"), language: form.get("language") === "en" ? "en" : "nb" } }));
  if (r.error) return r;
  revalidatePath("/app", "layout");
  return { saved: true };
}

/** Stripe Connect onboarding: off to Stripe, back to /settings/payments. */
export async function startCardPayments() {
  const r = await attempt(null, (call) => call("/stripe/connect", { method: "POST" }));
  if (r.error) return r;
  redirect(r.ok.url);
}

export async function startSubscription() {
  const r = await attempt(null, (call) => call("/billing/checkout", { method: "POST" }));
  if (r.error) return r;
  redirect(r.ok.url);
}

export async function openBillingPortal() {
  const r = await attempt(null, (call) => call("/billing/portal", { method: "POST" }));
  if (r.error) return r;
  redirect(r.ok.url);
}
