// src/components/SettingsForm.jsx
// A settings form from a list of fields: text fields, a choice, or a tick box. Shows "Saved."
// after saving, and keeps what was typed after an error. Read-only when `locked`.
"use client";

import { Field, FormError, Submit } from "./Form";
import { useCountedAction } from "./useCountedAction";

export function SettingsForm({ action, fields, submit, savedText, locked, lockedText }) {
  const [state, formAction, round] = useCountedAction(action);
  const v = state?.error ? (state.values ?? {}) : {};
  const bad = (name) => Boolean(state?.fields?.includes(name));
  return (
    <form key={round} action={formAction} className="max-w-xl space-y-5">
      <fieldset disabled={locked} className="space-y-5">
        {fields.map((f) => {
          if (f.row) {
            return (
              <div key={f.row.map((x) => x.name).join()} className={`grid gap-4 ${f.cols ?? "sm:grid-cols-2"}`}>
                {f.row.map((x) => <Field key={x.name} {...props(x, v, bad)} />)}
              </div>
            );
          }
          if (f.type === "checkbox") {
            return (
              <label key={f.name} className="flex items-start gap-3 text-sm">
                <input type="checkbox" name={f.name} defaultChecked={state?.error ? v[f.name] === "on" : f.defaultValue} className="mt-0.5 accent-brand" />
                <span><span className="font-medium text-slate-800">{f.label}</span>{f.hint ? <span className="block text-slate-500">{f.hint}</span> : null}</span>
              </label>
            );
          }
          if (f.options) {
            return (
              <div key={f.name}>
                <label htmlFor={`f-${f.name}`} className="mb-1 block text-sm font-medium text-slate-700">{f.label}</label>
                <select id={`f-${f.name}`} name={f.name} defaultValue={v[f.name] ?? f.defaultValue} className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                  {f.options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </div>
            );
          }
          return <Field key={f.name} {...props(f, v, bad)} />;
        })}
      </fieldset>
      {locked ? <p className="text-sm text-slate-500">{lockedText}</p> : (
        <>
          <FormError>{state?.error}</FormError>
          {state?.saved ? <p role="status" className="text-sm text-emerald-700">{savedText}</p> : null}
          <Submit>{submit}</Submit>
        </>
      )}
    </form>
  );
}

function props(f, v, bad) {
  const { defaultValue, ...rest } = f;
  return { ...rest, defaultValue: v[f.name] ?? defaultValue ?? "", invalid: bad(f.name) };
}
