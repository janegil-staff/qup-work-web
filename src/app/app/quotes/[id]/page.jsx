// src/app/app/quotes/[id]/page.jsx
// One quote: what the customer sees, and what the office can do with it now.
import Link from "next/link";
import { notFound } from "next/navigation";
import { office } from "@/lib/office";
import { fill, formatDate } from "@/lib/format";
import { clock } from "@/lib/time";
import { Lines } from "@/components/Lines";
import { ActionButton } from "@/components/ActionButton";
import { CopyLink } from "@/components/CopyLink";
import { Field } from "@/components/Form";
import { SmallForm } from "@/components/SmallForm";
import { ButtonLink, Card, DocBadge, Notice, PageHeader, quoteState } from "@/components/office";
import { acceptQuote, declineQuote, deleteQuote, invoiceQuote, sendQuote } from "../../money-actions";
import { EmailChoice } from "@/components/EmailChoice";

export default async function QuotePage({ params }) {
  const { id } = await params;
  const { o, t, lang, call } = await office();
  const data = await call(`/quotes/${id}`).catch((err) => (err.status === 404 || err.status === 400 ? null : Promise.reject(err)));
  if (!data) notFound();
  const q = data.quote;
  const Q = o.quotes;
  const state = quoteState(q);
  const when = (iso) => (iso ? `${formatDate(iso, lang)} ${clock(iso)}` : "");
  const via = q.answeredVia === "office" ? Q.viaOffice : "";
  const emailLine = q.email?.status ? fill(Q.emailStatus[q.email.status], { to: q.email.to ?? "" }) : null;

  return (
    <>
      <PageHeader title={`${q.number ? `#${q.number}` : Q.draftNumber} · ${q.title}`} back={["/app/quotes", Q.title]}>
        {q.status === "draft" ? <ButtonLink href={`/app/quotes/${id}/edit`} kind="secondary">{o.common.edit}</ButtonLink> : null}
        <a href={`/app/quotes/${id}/pdf?lang=${lang}`} className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50">{o.common.download}</a>
      </PageHeader>
      {state === "expired" ? <Notice tone="warn">{fill(Q.expiredNote, { date: formatDate(q.validUntil, lang) })}</Notice> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <Card>
          <dl className="mb-5 grid gap-4 text-sm sm:grid-cols-3">
            <div><dt className="text-slate-500">{Q.status}</dt><dd className="mt-1"><DocBadge state={state} names={o.quoteStatus} /></dd></div>
            <div><dt className="text-slate-500">{Q.customer}</dt><dd><Link href={`/app/customers/${q.customer.id}`} className="font-medium text-brand hover:underline">{q.customer.name}</Link></dd></div>
            <div><dt className="text-slate-500">{q.validUntil ? Q.validUntil : Q.validDays}</dt><dd>{q.validUntil ? formatDate(q.validUntil, lang) : q.validDays}</dd></div>
          </dl>
          {q.description ? <p className="mb-5 whitespace-pre-line text-slate-700">{q.description}</p> : null}
          {q.lines.length ? <Lines lines={q.lines} totals={q.totals} t={t} lang={lang} /> : <p className="text-sm text-slate-500">{o.errors.NO_LINES}</p>}
          {q.note ? <p className="mt-5 border-t border-slate-100 pt-4 text-sm whitespace-pre-line text-slate-600">{q.note}</p> : null}
        </Card>

        <div className="space-y-5">
          {q.status === "draft" ? (
            <Card>
              <h2 className="font-semibold">{Q.send}</h2>
              <p className="mb-4 text-sm text-slate-500">{Q.sendHint}</p>
              <SmallForm action={sendQuote.bind(null, id)} submit={Q.send}>
                <EmailChoice label={Q.emailIt} email={q.customer.email} noEmail={Q.noEmail} />
              </SmallForm>
              <div className="mt-4 border-t border-slate-100 pt-4">
                <ActionButton kind="danger" confirm={o.common.confirm} action={deleteQuote.bind(null, id)}>{Q.delete}</ActionButton>
              </div>
            </Card>
          ) : null}

          {q.status !== "draft" && q.url ? (
            <Card className="space-y-2">
              <CopyLink url={q.url} label={Q.link} copyText={o.common.copy} copiedText={o.common.copied} />
              {emailLine ? <p className={`text-sm ${q.email.status === "failed" ? "text-red-700" : "text-slate-500"}`}>{emailLine}</p> : null}
            </Card>
          ) : null}

          {state === "sent" ? (
            <Card>
              <h2 className="font-semibold">{Q.answerTitle}</h2>
              <p className="mb-4 text-sm text-slate-500">{Q.answerHint}</p>
              <SmallForm action={acceptQuote.bind(null, id)} submit={Q.accept}>
                <Field label={Q.acceptedBy} name="name" required maxLength={120} defaultValue={q.customer.name} />
              </SmallForm>
              <SmallForm action={declineQuote.bind(null, id)} submit={Q.decline} kind="danger" className="mt-5 border-t border-slate-100 pt-4">
                <Field label={Q.declineReason} name="reason" maxLength={500} />
              </SmallForm>
            </Card>
          ) : null}

          {q.status === "accepted" ? (
            <Card className="space-y-3">
              <p className="text-sm">{fill(Q.acceptedText, { name: q.acceptedBy ?? "", time: when(q.acceptedAt), via })}</p>
              {q.job ? <Link href={`/app/jobs/${q.job}`} className="block text-sm font-semibold text-brand hover:underline">{Q.job} →</Link> : null}
              <ActionButton kind="primary" action={invoiceQuote.bind(null, id)}>{Q.toInvoice}</ActionButton>
            </Card>
          ) : null}

          {q.status === "declined" ? (
            <Card>
              <p className="text-sm">{fill(Q.declinedText, { time: when(q.declinedAt), via })}</p>
              {q.declineReason ? <p className="mt-1 text-sm text-slate-600">{fill(Q.reason, { reason: q.declineReason })}</p> : null}
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
