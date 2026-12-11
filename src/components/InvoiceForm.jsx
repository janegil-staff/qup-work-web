// src/components/InvoiceForm.jsx
// A new invoice for one customer: finished jobs (their hours and materials), an accepted quote
// (its lines, at the fixed price), and/or your own lines. Also changing a draft: lines, note, days.
"use client";

import { Field, FormError, Submit } from "./Form";
import { LineEditor } from "./LineEditor";
import { useCountedAction } from "./useCountedAction";
import { fill, formatDate, kr } from "@/lib/format";
import { linesToRows } from "@/lib/money";

const parseRows = (json) => {
  try {
    const rows = JSON.parse(json);
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
};

export function InvoiceForm({ action, o, lang, customerId, jobs, quotes, chosenJobs = [], chosenQuote = "", invoice, vatRegistered, termsDays, submitLabel }) {
  const [state, formAction, round] = useCountedAction(action);
  const v = state?.values ?? {};
  const I = o.invoices;
  const ticked = new Set(v.jobs ?? chosenJobs);
  const quote = v.quote ?? chosenQuote;
  const rows = (v.rows && parseRows(v.rows)) || (invoice ? linesToRows(invoice.lines, lang) : []);
  const editing = Boolean(invoice);

  return (
    <form key={round} action={formAction} className="max-w-4xl space-y-6">
      {customerId ? <input type="hidden" name="customer" value={customerId} /> : null}

      {!editing ? (
        <>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700">{I.jobs}</legend>
            <p className="mb-2 text-sm text-slate-500">{I.jobsHint}</p>
            {jobs.length ? (
              <div className="space-y-2">
                {jobs.map((j) => (
                  <label key={j.id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
                    <input type="checkbox" name="jobs" value={j.id} defaultChecked={ticked.has(j.id)} className="accent-brand" />
                    <span className="flex-1"><span className="font-medium">#{j.number} {j.title}</span>{j.scheduledStart ? <span className="text-slate-500"> · {formatDate(j.scheduledStart, lang)}</span> : null}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">{I.noJobs}</p>
            )}
          </fieldset>

          {quotes.length ? (
            <fieldset>
              <legend className="text-sm font-medium text-slate-700">{I.quote}</legend>
              <p className="mb-2 text-sm text-slate-500">{I.quoteHint}</p>
              <div className="space-y-2">
                {[{ id: "", label: I.noQuote }, ...quotes.map((q) => ({ id: q.id, label: fill(I.quoteLine, { number: q.number, title: q.title, total: kr(q.totals.gross, lang) }) }))].map((q) => (
                  <label key={q.id || "none"} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
                    <input type="radio" name="quote" value={q.id} defaultChecked={quote === q.id} className="accent-brand" />
                    {q.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
        </>
      ) : null}

      <div>
        {!editing ? <p className="mb-2 text-sm text-slate-500">{I.extraHint}</p> : null}
        <LineEditor initial={rows} o={editing ? o : { ...o, lines: { ...o.lines, title: I.extraLines } }} lang={lang} vatRegistered={vatRegistered} badRows={state?.badRows ?? []} />
      </div>

      <div className="grid max-w-xl gap-5 sm:grid-cols-[1fr_10rem]">
        <Field label={I.note} name="note" maxLength={1000} defaultValue={v.note ?? invoice?.note} />
        <Field label={I.dueDays} name="dueDays" type="number" min={0} max={120} placeholder={String(termsDays)} defaultValue={v.dueDays ?? invoice?.dueDays} hint={fill(I.dueDaysHint, { days: termsDays })} />
      </div>
      <FormError>{state?.error}</FormError>
      <Submit>{submitLabel}</Submit>
    </form>
  );
}
