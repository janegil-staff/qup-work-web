// src/app/pay/[token]/PayButton.jsx
"use client";

import { useActionState } from "react";
import { payByCard } from "@/app/actions";
import { FormError, Submit } from "@/components/Form";

export function PayButton({ t, token, company }) {
  const [state, action] = useActionState(payByCard, null);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="token" value={token} />
      <Submit className="w-full">{t.pay.payCard}</Submit>
      <p className="text-xs text-slate-500">{t.pay.cardNote.replace("{company}", company)}</p>
      <FormError>{state?.error}</FormError>
    </form>
  );
}
