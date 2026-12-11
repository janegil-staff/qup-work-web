// src/app/login/LoginForm.jsx
"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";
import { Field, FormError, Submit } from "@/components/Form";

export function LoginForm({ t, next }) {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label={t.login.email} name="email" type="email" required autoComplete="email" defaultValue={state?.values?.email} />
      <Field label={t.login.password} name="password" type="password" required autoComplete="current-password" />
      <FormError>{state?.error}</FormError>
      <Submit className="w-full">{t.login.submit}</Submit>
    </form>
  );
}
