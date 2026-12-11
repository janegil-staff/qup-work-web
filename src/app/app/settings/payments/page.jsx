// src/app/app/settings/payments/page.jsx
// Card payments through Stripe Connect. Stripe sends the owner back here (?done=1, or ?retry=1).
import { office } from "@/lib/office";
import { startCardPayments } from "../../money-actions";
import { ActionButton } from "@/components/ActionButton";
import { Card, Notice } from "@/components/office";

export default async function Payments({ searchParams }) {
  const sp = await searchParams;
  const { user, company, o, call } = await office();
  const S = o.settings;
  // asks Stripe for the latest; the saved status if Stripe can't be reached
  const status = await call("/stripe/connect")
    .then((r) => r.stripe)
    .catch(() => ({ connected: Boolean(company.stripe?.accountId), chargesEnabled: Boolean(company.stripe?.chargesEnabled), detailsSubmitted: Boolean(company.stripe?.detailsSubmitted) }));
  const state = status.chargesEnabled ? "ready" : status.connected ? "pending" : "none";
  return (
    <Card className="max-w-2xl space-y-4">
      {sp.done && state !== "ready" ? <Notice tone="info">{S.payDone}</Notice> : null}
      {sp.retry ? <Notice tone="warn">{S.payRetry}</Notice> : null}
      <h2 className="text-lg font-semibold">{S.payTitle}</h2>
      <p className="text-slate-600">{S.payLead}</p>
      <p className={`flex items-center gap-2 font-medium ${state === "ready" ? "text-emerald-700" : state === "pending" ? "text-amber-700" : "text-slate-600"}`}>
        <span aria-hidden="true">{state === "ready" ? "✓" : state === "pending" ? "…" : "○"}</span>
        {state === "ready" ? S.payReady : state === "pending" ? S.payPending : S.payNone}
      </p>
      {state !== "ready" ? (
        user.role === "owner" ? (
          <ActionButton kind="primary" action={startCardPayments}>{state === "pending" ? S.payContinue : S.payStart}</ActionButton>
        ) : (
          <p className="text-sm text-slate-500">{S.ownerOnly}</p>
        )
      ) : null}
    </Card>
  );
}
