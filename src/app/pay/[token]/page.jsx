// src/app/pay/[token]/page.jsx
// The link in an invoice: see it, get the PDF, pay by card, or see what to pay from the bank.
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { getLang } from "@/lib/session";
import { fill, formatAccount, formatDate, kr } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Lines } from "@/components/Lines";
import { PayButton } from "./PayButton";

export const metadata = { robots: { index: false } };

export default async function PayPage({ params, searchParams }) {
  const { token } = await params;
  const { paid } = await searchParams;
  const { lang, t } = await getLang();
  const data = await api(`/pay/${encodeURIComponent(token)}`).catch(() => null);
  if (!data) notFound();
  const { invoice, canPayByCard } = data;
  const company = invoice.seller?.name ?? "";

  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="text-sm font-medium text-slate-500">{fill(t.pay.from, { company })}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{fill(t.pay.title, { number: invoice.number })}</h1>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-brand-soft p-5">
            <p className="text-sm text-slate-600">{t.pay.amount}</p>
            <p className="text-3xl font-extrabold">{kr(invoice.totals.gross, lang)}</p>
            <p className={`mt-1 text-sm ${invoice.overdue ? "font-semibold text-red-700" : "text-slate-600"}`}>
              {invoice.overdue ? t.pay.overdue : t.pay.due}: {formatDate(invoice.dueDate, lang)}
            </p>
          </div>
          <div className="flex flex-col justify-center gap-3" aria-live="polite">
            {invoice.status === "paid" ? (
              <p className="rounded-xl bg-emerald-50 px-5 py-4 text-emerald-900">{fill(t.pay.paid, { date: formatDate(invoice.paidAt, lang) })}</p>
            ) : invoice.status === "credited" ? (
              <p className="rounded-xl bg-slate-100 px-5 py-4 text-slate-800">{t.pay.credited}</p>
            ) : paid ? (
              <p className="rounded-xl bg-emerald-50 px-5 py-4 text-emerald-900">{t.pay.paidJustNow}</p>
            ) : canPayByCard ? (
              <PayButton t={t} token={token} company={company} />
            ) : null}
          </div>
        </div>

        {invoice.status === "sent" && !paid ? (
          <section className="mt-6 rounded-xl border border-slate-200 p-5">
            <h2 className="font-semibold">{t.pay.bankTitle}</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
              <dt className="text-slate-500">{t.pay.account}</dt>
              <dd className="font-mono">{formatAccount(invoice.seller?.bankAccount)}</dd>
              {invoice.kid ? (
                <>
                  <dt className="text-slate-500">{t.pay.kid}</dt>
                  <dd className="font-mono">{invoice.kid}</dd>
                </>
              ) : (
                <>
                  <dt className="text-slate-500">{t.pay.reference}</dt>
                  <dd>{fill(t.pay.referenceValue, { number: invoice.number })}</dd>
                </>
              )}
              <dt className="text-slate-500">{t.pay.amount}</dt>
              <dd>{kr(invoice.totals.gross, lang)}</dd>
            </dl>
          </section>
        ) : null}

        <section className="mt-6 rounded-xl border border-slate-200 p-5">
          <Lines lines={invoice.lines} totals={invoice.totals} t={t} lang={lang} />
          <a href={`/pay/${encodeURIComponent(token)}/pdf?lang=${lang}`} className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
            {t.pay.pdf} ↓
          </a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
