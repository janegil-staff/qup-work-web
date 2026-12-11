// src/lib/attempt.js
// For the office's server actions: run API calls as the signed-in user, and on failure hand the
// form back what it needs to show the error and keep what was typed.

import { office, officeError } from "./office.js";

/** Runs fn(call); returns { ok } or { error, fields, values }. */
export async function attempt(form, fn) {
  const { t, call } = await office();
  try {
    return { ok: await fn(call) };
  } catch (err) {
    // keep what was typed; ticked boxes stay lists
    const values = form ? { ...Object.fromEntries(form), assignees: form.getAll("assignees").map(String), jobs: form.getAll("jobs").map(String) } : {};
    // a nested field ("invoiceSettings.bankAccount") is named by its first and its last part
    const fields = (err.details ?? []).flatMap((d) => {
      const parts = String(d.path).split(".");
      return [...new Set([parts[0], parts.at(-1)])];
    });
    return { error: officeError(t, err), fields, values };
  }
}
