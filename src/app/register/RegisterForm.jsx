// src/app/register/RegisterForm.jsx
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { register } from "@/app/actions";
import { Field, FormError, Submit } from "@/components/Form";

export function RegisterForm({ t }) {
  const [state, action] = useActionState(register, null);
  const v = state?.values ?? {};
  const bad = (name) => state?.fields?.includes(name);
  return (
    <form action={action} className="mt-8 space-y-4" noValidate={false}>
      <Field label={t.register.company} name="companyName" required maxLength={120} autoComplete="organization" defaultValue={v.companyName} invalid={bad("companyName")} />
      <Field label={t.register.orgNumber} name="orgNumber" inputMode="numeric" pattern="[0-9 ]{9,11}" defaultValue={v.orgNumber} invalid={bad("orgNumber")} />
      <Field label={t.register.name} name="name" required maxLength={120} autoComplete="name" defaultValue={v.name} invalid={bad("name")} />
      <Field label={t.register.email} name="email" type="email" required autoComplete="email" defaultValue={v.email} invalid={bad("email")} />
      <Field label={t.register.phone} name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} invalid={bad("phone")} />
      <Field label={t.register.password} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" hint={t.register.passwordHint} invalid={bad("password")} />
      <label className="flex items-start gap-3 text-sm text-slate-700">
        <input type="checkbox" name="terms" required defaultChecked={v.terms === "on"} className="mt-0.5 h-5 w-5 rounded border-slate-300 accent-brand" />
        <span>
          {t.register.terms}{" "}
          <Link href="/privacy" className="text-brand underline" target="_blank">
            {t.footer.privacy}
          </Link>
        </span>
      </label>
      <FormError>{state?.error}</FormError>
      <Submit className="w-full">{t.register.submit}</Submit>
    </form>
  );
}
