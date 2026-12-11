// src/components/SmallForm.jsx
// A short form that runs one server action (send, accept, mark as paid …) and shows its error.
// The fields come as children.
"use client";

import { useActionState } from "react";
import { FormError, Submit } from "./Form";

export function SmallForm({ action, submit, kind = "primary", children, doneText, className = "" }) {
  const [state, formAction] = useActionState(action, null);
  if (state?.done && doneText) return <p role="status" className="text-sm text-emerald-700">{doneText}</p>;
  return (
    <form action={formAction} className={`space-y-3 ${className}`}>
      {children}
      <FormError>{state?.error}</FormError>
      <Submit kind={kind}>{submit}</Submit>
    </form>
  );
}
