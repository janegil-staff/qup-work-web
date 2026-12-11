// src/components/Form.jsx
// Form pieces: labelled fields, the submit button (busy while sending) and the error line.
"use client";

import { useFormStatus } from "react-dom";

export function Field({ label, name, hint, invalid, className = "", ...props }) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={invalid || undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 ${invalid ? "border-red-500" : "border-slate-300"}`}
        {...props}
      />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Submit({ children, kind = "primary", className = "", ...props }) {
  const { pending } = useFormStatus();
  const look =
    kind === "primary"
      ? "bg-brand text-white hover:bg-brand-dark"
      : kind === "danger"
        ? "border border-slate-300 bg-white text-red-700 hover:bg-red-50"
        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50";
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={`inline-flex min-h-12 items-center justify-center rounded-lg px-5 font-semibold transition disabled:opacity-60 ${look} ${className}`} {...props}>
      {pending ? "…" : children}
    </button>
  );
}

export function FormError({ children }) {
  return children ? (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {children}
    </p>
  ) : null;
}
