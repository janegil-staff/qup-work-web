// src/app/app/actions.js
// Server actions for the office: customers, jobs and people. Each calls the API as the
// signed-in user, then sends the browser on, or returns { error } for the form to show.
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { office, officeError } from "@/lib/office";
import { osloToIso } from "@/lib/time";

const text = (form, name) => String(form.get(name) ?? "").trim();
const optional = (form, name) => text(form, name) || undefined;

function addressFrom(form) {
  const address = { street: optional(form, "street"), postalCode: optional(form, "postalCode"), city: optional(form, "city") };
  return Object.values(address).some(Boolean) ? address : undefined;
}

/** Runs an API call; on failure returns { error, values } for the form instead of throwing. */
async function attempt(form, fn) {
  const { t, call } = await office();
  try {
    return { ok: await fn(call) };
  } catch (err) {
    // keep what was typed; several ticked people stay a list
    const values = form ? { ...Object.fromEntries(form), assignees: form.getAll("assignees").map(String) } : {};
    return { error: officeError(t, err), fields: (err.details ?? []).map((d) => String(d.path).split(".")[0]), values };
  }
}

// ── Customers ──

function customerBody(form) {
  const orgNumber = text(form, "orgNumber");
  return {
    type: form.get("type") === "business" || orgNumber ? "business" : "private",
    name: text(form, "name"),
    ...(orgNumber ? { orgNumber } : {}),
    contactPerson: optional(form, "contactPerson"),
    email: optional(form, "email"),
    phone: optional(form, "phone"),
    address: addressFrom(form) ?? {},
    notes: optional(form, "notes"),
    language: form.get("language") === "en" ? "en" : "nb",
  };
}

export async function createCustomer(_prev, form) {
  const r = await attempt(form, (call) => call("/customers", { method: "POST", body: customerBody(form) }));
  if (r.error) return r;
  redirect(`/app/customers/${r.ok.customer.id}`);
}

export async function updateCustomer(id, _prev, form) {
  const r = await attempt(form, (call) => call(`/customers/${id}`, { method: "PATCH", body: customerBody(form) }));
  if (r.error) return r;
  redirect(`/app/customers/${id}`);
}

export async function setCustomerArchived(id, archived) {
  const r = await attempt(null, (call) => call(`/customers/${id}`, { method: "PATCH", body: { archived } }));
  if (r.error) return r;
  revalidatePath(`/app/customers/${id}`);
  return { done: true };
}

export async function deleteCustomer(id) {
  const r = await attempt(null, (call) => call(`/customers/${id}`, { method: "DELETE" }));
  if (r.error) return r;
  redirect("/app/customers");
}

// ── Jobs ──

function jobBody(form, { forUpdate = false } = {}) {
  const start = osloToIso(text(form, "start"));
  const end = osloToIso(text(form, "end"));
  const body = {
    title: text(form, "title"),
    description: optional(form, "description") ?? (forUpdate ? "" : undefined),
    customer: text(form, "customer"),
    priority: ["low", "normal", "high"].includes(text(form, "priority")) ? text(form, "priority") : "normal",
    assignees: form.getAll("assignees").map(String).filter(Boolean),
    address: addressFrom(form),
  };
  // on create an empty time is left out; on update it clears the time
  if (start || forUpdate) body.scheduledStart = start ?? null;
  if (end || forUpdate) body.scheduledEnd = end ?? null;
  return body;
}

/** "?w=" for the job page: who is double-booked on which job number. */
const warningsParam = (warnings) => (warnings?.length ? `?w=${encodeURIComponent(warnings.map((w) => `${w.user}:${w.number}`).join(","))}` : "");

export async function createJob(_prev, form) {
  const r = await attempt(form, (call) => call("/jobs", { method: "POST", body: jobBody(form) }));
  if (r.error) return r;
  redirect(`/app/jobs/${r.ok.job.id}${warningsParam(r.ok.warnings)}`);
}

export async function updateJob(id, _prev, form) {
  const r = await attempt(form, (call) => call(`/jobs/${id}`, { method: "PATCH", body: jobBody(form, { forUpdate: true }) }));
  if (r.error) return r;
  redirect(`/app/jobs/${id}${warningsParam(r.ok.warnings)}`);
}

export async function changeJobStatus(id, status, _prev, form) {
  const reason = form ? optional(form, "reason") : undefined;
  const r = await attempt(form, (call) => call(`/jobs/${id}/status`, { method: "POST", body: { status, ...(reason ? { reason } : {}) } }));
  if (r.error) return r;
  revalidatePath(`/app/jobs/${id}`);
  return { done: true };
}

export async function deleteJob(id) {
  const r = await attempt(null, (call) => call(`/jobs/${id}`, { method: "DELETE" }));
  if (r.error) return r;
  redirect("/app/jobs");
}

export async function sendReport(id) {
  const r = await attempt(null, (call) => call(`/jobs/${id}/report/send`, { method: "POST", body: {} }));
  if (r.error) return r;
  return { sentTo: r.ok.to };
}

// ── People ──

export async function invitePerson(_prev, form) {
  const r = await attempt(form, (call) =>
    call("/users/invite", { method: "POST", body: { name: text(form, "name"), email: text(form, "email"), role: form.get("role") === "office" ? "office" : "worker", language: form.get("language") === "en" ? "en" : "nb" } }),
  );
  if (r.error) return r;
  revalidatePath("/app/people");
  return { invited: r.ok.emailedTo };
}

export async function reinvitePerson(id) {
  const r = await attempt(null, (call) => call(`/users/${id}/reinvite`, { method: "POST", body: {} }));
  if (r.error) return r;
  revalidatePath("/app/people");
  return { invited: r.ok.emailedTo };
}

export async function updatePerson(id, changes) {
  const r = await attempt(null, (call) => call(`/users/${id}`, { method: "PATCH", body: changes }));
  if (r.error) return r;
  revalidatePath("/app/people");
  return { done: true };
}

export async function removeInvite(id) {
  const r = await attempt(null, (call) => call(`/users/${id}`, { method: "DELETE" }));
  if (r.error) return r;
  revalidatePath("/app/people");
  return { done: true };
}
