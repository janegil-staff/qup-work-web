// src/app/invite/[token]/InviteForm.jsx
"use client";

import { useActionState } from "react";
import { acceptInvite } from "@/app/actions";
import { Field, FormError, Submit } from "@/components/Form";

export function InviteForm({ t, token }) {
  const [state, action] = useActionState(acceptInvite, null);
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label={t.invite.name} name="name" maxLength={120} autoComplete="name" />
      <Field label={t.invite.password} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" hint={t.register.passwordHint} />
      <FormError>{state?.error}</FormError>
      <Submit className="w-full">{t.invite.submit}</Submit>
    </form>
  );
}
