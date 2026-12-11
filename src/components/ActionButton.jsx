// src/components/ActionButton.jsx
// A button that runs one server action, asks first if told to, and shows the answer.
"use client";

import { useState, useTransition } from "react";

export function ActionButton({ action, children, confirm, kind = "secondary", done, className = "" }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState(null);
  const look =
    kind === "primary"
      ? "bg-brand text-white hover:bg-brand-dark"
      : kind === "danger"
        ? "border border-red-200 bg-white text-red-700 hover:bg-red-50"
        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50";
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          start(async () => setResult((await action()) ?? null));
        }}
        className={`inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold disabled:opacity-60 ${look} ${className}`}
      >
        {pending ? "…" : children}
      </button>
      {result?.error ? (
        <span role="alert" className="text-sm text-red-700">
          {result.error}
        </span>
      ) : result && done ? (
        <span role="status" className="text-sm text-emerald-700">
          {done(result)}
        </span>
      ) : null}
    </span>
  );
}
