// src/components/JobForm.jsx
// Creating and changing a job: customer, what, when, who, and (if not the customer's) where.
"use client";

import { useCountedAction } from "./useCountedAction";
import { Field, FormError, Submit } from "./Form";

export function JobForm({ action, o, customers, people, job, initial = {}, submitLabel }) {
  const [state, formAction, round] = useCountedAction(action);
  const v = state?.values ?? {};
  const pick = (name, fallback) => (v[name] !== undefined ? v[name] : fallback);
  const chosen = new Set(state?.values?.assignees ?? (job?.assignees ?? []).map((p) => p.id ?? p).concat(initial.person ? [initial.person] : []));
  const bad = (name) => state?.fields?.includes(name);
  const select = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base shadow-sm focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none";

  return (
    <form key={round} action={formAction} className="max-w-2xl space-y-5">
      <div>
        <label htmlFor="f-customer" className="mb-1 block text-sm font-medium text-slate-700">{o.jobs.customer}</label>
        <select id="f-customer" name="customer" required defaultValue={pick("customer", job?.customer?.id ?? initial.customer ?? "")} className={select} aria-invalid={bad("customer") || undefined}>
          <option value="" disabled>{o.jobs.chooseCustomer}</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <Field label={o.jobs.titleLabel} name="title" required maxLength={160} defaultValue={pick("title", job?.title)} invalid={bad("title")} />
      <div>
        <label htmlFor="f-description" className="mb-1 block text-sm font-medium text-slate-700">{o.jobs.description}</label>
        <textarea id="f-description" name="description" rows={4} maxLength={5000} defaultValue={pick("description", job?.description)} className={select} />
      </div>

      <fieldset className="space-y-3">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={o.jobs.start} name="start" type="datetime-local" defaultValue={pick("start", initial.start)} invalid={bad("scheduledStart")} />
          <Field label={o.jobs.end} name="end" type="datetime-local" defaultValue={pick("end", initial.end)} invalid={bad("scheduledEnd")} />
        </div>
        <p className="text-sm text-slate-500">{o.jobs.timeHint}</p>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700">{o.jobs.people}</legend>
        <div className="flex flex-wrap gap-2">
          {people.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
              <input type="checkbox" name="assignees" value={p.id} defaultChecked={chosen.has(p.id)} className="accent-brand" />
              {p.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="f-priority" className="mb-1 block text-sm font-medium text-slate-700">{o.jobs.priority}</label>
        <select id="f-priority" name="priority" defaultValue={pick("priority", job?.priority ?? "normal")} className={`${select} sm:w-48`}>
          {["low", "normal", "high"].map((p) => (
            <option key={p} value={p}>{o.priority[p]}</option>
          ))}
        </select>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-slate-700">{o.jobs.address}</legend>
        <p className="text-sm text-slate-500">{o.jobs.addressHint}</p>
        <Field label={o.jobs.street} name="street" maxLength={120} defaultValue={pick("street", job?.address?.street)} />
        <div className="grid grid-cols-[8rem_1fr] gap-4">
          <Field label={o.jobs.postalCode} name="postalCode" maxLength={10} defaultValue={pick("postalCode", job?.address?.postalCode)} />
          <Field label={o.jobs.city} name="city" maxLength={80} defaultValue={pick("city", job?.address?.city)} />
        </div>
      </fieldset>

      <FormError>{state?.error}</FormError>
      <Submit>{submitLabel}</Submit>
    </form>
  );
}
