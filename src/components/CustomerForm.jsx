// src/components/CustomerForm.jsx
"use client";

import { useCountedAction } from "./useCountedAction";
import { Field, FormError, Submit } from "./Form";

export function CustomerForm({ action, o, customer, submitLabel }) {
  const [state, formAction, round] = useCountedAction(action);
  const v = state?.values ?? {};
  const pick = (name, fallback) => (v[name] !== undefined ? v[name] : fallback ?? "");
  const bad = (name) => state?.fields?.includes(name);
  const input = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base shadow-sm focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none";
  return (
    <form key={round} action={formAction} className="max-w-2xl space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700">{o.customers.type}</legend>
        <div className="flex gap-4">
          {["private", "business"].map((type) => (
            <label key={type} className="flex items-center gap-2">
              <input type="radio" name="type" value={type} defaultChecked={pick("type", customer?.type ?? "private") === type} className="accent-brand" />
              {o.customers[type]}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={o.customers.name} name="name" required maxLength={120} defaultValue={pick("name", customer?.name)} invalid={bad("name")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`${o.customers.orgNumber} (${o.common.optional})`} name="orgNumber" inputMode="numeric" defaultValue={pick("orgNumber", customer?.orgNumber)} invalid={bad("orgNumber")} />
        <Field label={`${o.customers.contactPerson} (${o.common.optional})`} name="contactPerson" maxLength={120} defaultValue={pick("contactPerson", customer?.contactPerson)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={o.customers.email} name="email" type="email" defaultValue={pick("email", customer?.email)} invalid={bad("email")} />
        <Field label={o.customers.phone} name="phone" type="tel" defaultValue={pick("phone", customer?.phone)} invalid={bad("phone")} />
      </div>
      <Field label={o.jobs.street} name="street" maxLength={120} defaultValue={pick("street", customer?.address?.street)} />
      <div className="grid grid-cols-[8rem_1fr] gap-4">
        <Field label={o.jobs.postalCode} name="postalCode" maxLength={10} defaultValue={pick("postalCode", customer?.address?.postalCode)} />
        <Field label={o.jobs.city} name="city" maxLength={80} defaultValue={pick("city", customer?.address?.city)} />
      </div>
      <div>
        <label htmlFor="f-language" className="mb-1 block text-sm font-medium text-slate-700">{o.customers.language}</label>
        <select id="f-language" name="language" defaultValue={pick("language", customer?.language ?? "nb")} className={`${input} sm:w-48`}>
          <option value="nb">Norsk</option>
          <option value="en">English</option>
        </select>
      </div>
      <div>
        <label htmlFor="f-notes" className="mb-1 block text-sm font-medium text-slate-700">{o.customers.notes}</label>
        <textarea id="f-notes" name="notes" rows={3} maxLength={2000} defaultValue={pick("notes", customer?.notes)} className={input} />
      </div>
      <FormError>{state?.error}</FormError>
      <Submit>{submitLabel}</Submit>
    </form>
  );
}
