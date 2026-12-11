// src/app/quote/[token]/QuoteAnswer.jsx
"use client";

import { useActionState, useState } from "react";
import { answerQuote } from "@/app/actions";
import { Field, FormError, Submit } from "@/components/Form";

export function QuoteAnswer({ t, token }) {
  const [state, action] = useActionState(answerQuote, null);
  const [declining, setDeclining] = useState(false);
  return (
    <div className="space-y-6">
      <form action={action} className="space-y-4 rounded-xl bg-brand-soft p-5">
        <h2 className="text-lg font-semibold">{t.quote.answerTitle}</h2>
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="answer" value="accept" />
        <Field label={t.quote.nameLabel} name="name" required maxLength={120} autoComplete="name" />
        <p className="text-sm text-slate-600">{t.quote.acceptNote}</p>
        <FormError>{state?.error}</FormError>
        <Submit className="w-full sm:w-auto">{t.quote.accept}</Submit>
      </form>
      {declining ? (
        <form action={action} className="space-y-4 rounded-xl border border-slate-200 p-5">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="answer" value="decline" />
          <Field label={t.quote.reasonLabel} name="reason" maxLength={500} />
          <Submit kind="danger">{t.quote.decline}</Submit>
        </form>
      ) : (
        <button type="button" onClick={() => setDeclining(true)} className="text-sm font-medium text-slate-600 underline hover:text-slate-900">
          {t.quote.declineTitle}
        </button>
      )}
    </div>
  );
}
