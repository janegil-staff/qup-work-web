// src/components/QuoteForm.jsx
// Making and changing a quote: customer, what it is for, the lines, a note and how long it is valid.
"use client";

import { Field, FormError, Submit } from "./Form";
import { LineEditor } from "./LineEditor";
import { useCountedAction } from "./useCountedAction";
import { linesToRows } from "@/lib/money";

const parseRows = (json) => {
  try {
    const rows = JSON.parse(json);
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
};

export function QuoteForm({ action, o, lang, customers, quote, initialCustomer, vatRegistered, submitLabel }) {
  const [state, formAction, round] = useCountedAction(action);
  const v = state?.values ?? {};
  const pick = (name, fallback) => (v[name] !== undefined ? v[name] : fallback);
  const rows = (v.rows && parseRows(v.rows)) || linesToRows(quote?.lines, lang);
  const Q = o.quotes;
  const select = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
  return (
    <form key={round} action={formAction} className="max-w-4xl space-y-5">
      {customers ? (
        <div>
          <label htmlFor="f-customer" className="mb-1 block text-sm font-medium text-slate-700">{Q.customer}</label>
          <select id="f-customer" name="customer" required defaultValue={pick("customer", initialCustomer ?? "")} className={`${select} max-w-xl`}>
            <option value="" disabled>{o.jobs.chooseCustomer}</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      ) : null}
      <div className="max-w-xl space-y-5">
        <Field label={Q.titleLabel} name="title" required maxLength={160} defaultValue={pick("title", quote?.title)} />
        <div>
          <label htmlFor="f-description" className="mb-1 block text-sm font-medium text-slate-700">{Q.description}</label>
          <textarea id="f-description" name="description" rows={4} maxLength={5000} defaultValue={pick("description", quote?.description)} className={select} />
        </div>
      </div>
      <LineEditor initial={rows} o={o} lang={lang} vatRegistered={vatRegistered} badRows={state?.badRows ?? []} />
      <div className="grid max-w-xl gap-5 sm:grid-cols-[1fr_10rem]">
        <Field label={Q.note} name="note" maxLength={1000} hint={Q.noteHint} defaultValue={pick("note", quote?.note)} />
        <Field label={Q.validDays} name="validDays" type="number" min={1} max={365} defaultValue={pick("validDays", quote?.validDays ?? 30)} />
      </div>
      <FormError>{state?.error}</FormError>
      <Submit>{submitLabel}</Submit>
    </form>
  );
}
