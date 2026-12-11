// src/app/app/invoices/[id]/page.jsx
// One invoice or credit note: what the customer gets, and what the office can do with it now.
import Link from "next/link";
import { notFound } from "next/navigation";
import { office } from "@/lib/office";
import { fill, formatAccount, formatDate } from "@/lib/format";
import { todayOslo } from "@/lib/time";
import { Lines } from "@/components/Lines";
import { ActionButton } from "@/components/ActionButton";
import { CopyLink } from "@/components/CopyLink";
import { EmailChoice } from "@/components/EmailChoice";
import { Field } from "@/components/Form";
import { SmallForm } from "@/components/SmallForm";
import { ButtonLink, Card, DocBadge, PageHeader, invoiceState } from "@/components/office";
import { creditInvoice, deleteInvoice, markInvoicePaid, remindInvoice, sendInvoice } from "../../money-actions";

export default async function InvoicePage({ params }) {
  const { id } = await params;
  const { o, t, lang, call } = await office();
  const data = await call(`/invoices/${id}`).catch((err) => (err.status === 404 || err.status === 400 ? null : Promise.reject(err)));
  if (!data) notFound();
  const inv = data.invoice;
  const I = o.invoices;
  const isCredit = inv.type === "credit";
  const other = inv.creditedBy ?? inv.creditFor;
  const [related, quote, jobs] = await Promise.all([
    other ? call(`/invoices/${other}`).then((r) => r.invoice).catch(() => null) : null,
    inv.quote ? call(`/quotes/${inv.quote}`).then((r) => r.quote).catch(() => null) : null,
    Promise.all((inv.jobs ?? []).slice(0, 50).map((j) => call(`/jobs/${j}`).then((r) => r.job).catch(() => null))),
  ]);
  const name = isCredit ? I.credit : I.invoice;
  const emailLine = inv.email?.status ? fill(I.emailStatus[inv.email.status], { to: inv.email.to ?? "" }) : null;
  const lastReminder = inv.reminders?.at(-1);
  const canCredit = !isCredit && ["sent", "paid"].includes(inv.status);

  return (
    <>
      <PageHeader title={`${name} ${inv.number ? `#${inv.number}` : `(${I.draftNumber.toLowerCase()})`} · ${inv.customer.name}`} back={["/app/invoices", I.title]}>
        {inv.status === "draft" ? <ButtonLink href={`/app/invoices/${id}/edit`} kind="secondary">{o.common.edit}</ButtonLink> : null}
        <a href={`/app/invoices/${id}/pdf?lang=${lang}`} className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50">{o.common.download}</a>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <Card>
          <dl className="mb-5 grid gap-4 text-sm sm:grid-cols-3">
            <div><dt className="text-slate-500">{I.status}</dt><dd className="mt-1"><DocBadge state={invoiceState(inv)} names={o.invoiceStatus} /></dd></div>
            <div><dt className="text-slate-500">{I.customer}</dt><dd><Link href={`/app/customers/${inv.customer.id}`} className="font-medium text-brand hover:underline">{inv.customer.name}</Link></dd></div>
            {inv.issueDate ? <div><dt className="text-slate-500">{I.date}</dt><dd>{formatDate(inv.issueDate, lang)}</dd></div> : null}
            {inv.dueDate && !isCredit ? <div><dt className="text-slate-500">{I.due}</dt><dd className={inv.overdue ? "font-semibold text-red-700" : ""}>{formatDate(inv.dueDate, lang)}</dd></div> : null}
            {inv.kid ? <div><dt className="text-slate-500">{I.kid}</dt><dd className="tabular-nums">{inv.kid}</dd></div> : null}
            {inv.seller?.bankAccount && !isCredit ? <div><dt className="text-slate-500">{I.account}</dt><dd className="tabular-nums">{formatAccount(inv.seller.bankAccount)}</dd></div> : null}
          </dl>
          {inv.lines.length ? <Lines lines={inv.lines} totals={inv.totals} t={t} lang={lang} /> : <p className="text-sm text-slate-500">{o.errors.NO_LINES}</p>}
          {inv.note ? <p className="mt-5 border-t border-slate-100 pt-4 text-sm whitespace-pre-line text-slate-600">{inv.note}</p> : null}
          <ul className="mt-5 space-y-1 border-t border-slate-100 pt-4 text-sm empty:hidden">
            {related ? <li><Link href={`/app/invoices/${related.id}`} className="text-brand hover:underline">{fill(isCredit ? I.creditFor : I.creditedBy, { number: related.number })}</Link></li> : null}
            {inv.reason ? <li className="text-slate-600">{fill(I.reason, { reason: inv.reason })}</li> : null}
            {quote ? <li><Link href={`/app/quotes/${quote.id}`} className="text-brand hover:underline">{fill(I.fromQuote, { number: quote.number })}</Link></li> : null}
            {jobs.filter(Boolean).length ? (
              <li>{I.fromJobs}: {jobs.filter(Boolean).map((j, n) => <span key={j.id}>{n ? ", " : ""}<Link href={`/app/jobs/${j.id}`} className="text-brand hover:underline">#{j.number} {j.title}</Link></span>)}</li>
            ) : null}
          </ul>
        </Card>

        <div className="space-y-5">
          {inv.status === "draft" ? (
            <Card>
              <h2 className="font-semibold">{I.send}</h2>
              <p className="mb-4 text-sm text-slate-500">{I.sendHint}</p>
              <SmallForm action={sendInvoice.bind(null, id)} submit={I.send}>
                <EmailChoice label={I.emailIt} email={inv.customer.email} noEmail={I.noEmail} />
              </SmallForm>
              <div className="mt-4 border-t border-slate-100 pt-4">
                <ActionButton kind="danger" confirm={o.common.confirm} action={deleteInvoice.bind(null, id)}>{I.delete}</ActionButton>
              </div>
            </Card>
          ) : null}

          {inv.status !== "draft" ? (
            <Card className="space-y-2">
              {inv.payUrl ? <CopyLink url={inv.payUrl} label={I.payLink} copyText={o.common.copy} copiedText={o.common.copied} /> : null}
              {emailLine ? <p className={`text-sm ${inv.email.status === "failed" ? "text-red-700" : "text-slate-500"}`}>{emailLine}</p> : null}
              {inv.status === "paid" ? <p className="text-sm font-medium text-emerald-700">{fill(I.paidAt, { date: formatDate(inv.paidAt, lang) })} {I.paidWith[inv.payment?.method] ?? ""}</p> : null}
              {lastReminder ? <p className="text-sm text-slate-500">{fill(I.reminders, { count: inv.reminders.length, date: formatDate(lastReminder.at, lang) })}</p> : null}
            </Card>
          ) : null}

          {!isCredit && inv.status === "sent" ? (
            <Card className="space-y-5">
              <ActionButton kind={inv.overdue ? "primary" : "secondary"} action={remindInvoice.bind(null, id)} doneText={I.reminded.replace("{to}", "{reminded}")}>{I.remind}</ActionButton>
              <div className="border-t border-slate-100 pt-4">
                <h2 className="font-semibold">{I.markPaid}</h2>
                <p className="mb-3 text-sm text-slate-500">{I.markPaidHint}</p>
                <SmallForm action={markInvoicePaid.bind(null, id)} submit={I.markPaid} kind="secondary">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="f-method" className="mb-1 block text-sm font-medium text-slate-700">{I.method}</label>
                      <select id="f-method" name="method" defaultValue="bank" className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm">
                        <option value="bank">{I.methods.bank}</option>
                        <option value="other">{I.methods.other}</option>
                      </select>
                    </div>
                    <Field label={I.paidDate} name="paidAt" type="date" defaultValue={todayOslo()} max={todayOslo()} />
                  </div>
                </SmallForm>
              </div>
            </Card>
          ) : null}

          {canCredit ? (
            <Card>
              <details>
                <summary className="cursor-pointer font-semibold">{I.creditTitle}</summary>
                <p className="mt-2 mb-3 text-sm text-slate-500">{I.creditHint}</p>
                <SmallForm action={creditInvoice.bind(null, id)} submit={I.creditDo} kind="danger">
                  <Field label={I.creditReason} name="reason" required maxLength={500} />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="email" defaultChecked={Boolean(inv.customer.email)} className="accent-brand" /> {I.creditEmail}
                  </label>
                </SmallForm>
              </details>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
