// src/app/app/settings/billing/page.jsx
// The company's Qup Work subscription. Stripe sends the owner back here (?done=1).
import { office } from "@/lib/office";
import { fill, formatDate } from "@/lib/format";
import { openBillingPortal, startSubscription } from "../../money-actions";
import { ActionButton } from "@/components/ActionButton";
import { Card, Notice } from "@/components/office";

export default async function Billing({ searchParams }) {
  const sp = await searchParams;
  const { user, o, lang, call } = await office();
  const S = o.settings;
  const { billing: b } = await call("/billing");
  const sub = b.subscription;
  const isOwner = user.role === "owner";
  const price = process.env.QUPWORK_PRICE || "499";
  let line;
  let tone = "info";
  if (b.plan === "active") {
    line = sub?.status === "past_due" ? S.planPastDue : S.planActive;
    if (sub?.status === "past_due") tone = "warn";
  } else if (b.plan === "trial" && b.access) {
    line = fill(S.planTrial, { days: b.trialDaysLeft, date: formatDate(b.trialEndsAt, lang) });
  } else if (b.plan === "cancelled") {
    line = S.planCancelled;
    tone = "warn";
  } else {
    line = S.planTrialOver;
    tone = "warn";
  }
  return (
    <Card className="max-w-2xl space-y-4">
      {sp.done && b.plan !== "active" ? <Notice tone="good">{S.planDone}</Notice> : null}
      <h2 className="text-lg font-semibold">{S.planTitle}</h2>
      <Notice tone={tone}>{line}</Notice>
      {sub?.currentPeriodEnd ? <p className="text-sm text-slate-600">{fill(sub.cancelAtPeriodEnd ? S.planEnds : S.planRenews, { date: formatDate(sub.currentPeriodEnd, lang) })}</p> : null}
      <p className="text-slate-600">{fill(S.planPrice, { price })}</p>
      {isOwner ? (
        <div className="flex flex-wrap gap-2">
          {b.plan !== "active" ? <ActionButton kind="primary" action={startSubscription}>{S.planStart}</ActionButton> : null}
          {sub ? <ActionButton action={openBillingPortal}>{S.planManage}</ActionButton> : null}
        </div>
      ) : (
        <p className="text-sm text-slate-500">{S.ownerOnly}</p>
      )}
    </Card>
  );
}
