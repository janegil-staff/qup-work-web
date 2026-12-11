// src/app/quote/[token]/page.jsx
// The link in a quote email: see the quote and accept or decline it, without signing in.
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { getLang } from "@/lib/session";
import { fill, formatDate } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Lines } from "@/components/Lines";
import { QuoteAnswer } from "./QuoteAnswer";

export const metadata = { robots: { index: false } };

export default async function QuotePage({ params, searchParams }) {
  const { token } = await params;
  const { answered } = await searchParams;
  const { lang, t } = await getLang();
  const quote = (await api(`/quote/${encodeURIComponent(token)}`).catch(() => null))?.quote;
  if (!quote) notFound();
  const company = quote.seller?.name ?? "";
  const by = quote.acceptedBy ? fill(t.quote.acceptedBy, { name: quote.acceptedBy }) : "";

  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="text-sm font-medium text-slate-500">{fill(t.quote.from, { company })}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{quote.title}</h1>
        <p className="mt-1 text-slate-600">
          {fill(t.quote.title, { number: quote.number })} · {fill(t.quote.validUntil, { date: formatDate(quote.validUntil, lang) })}
        </p>
        {quote.description ? <p className="mt-4 whitespace-pre-line text-slate-700">{quote.description}</p> : null}

        <section className="mt-8 rounded-xl border border-slate-200 p-5">
          <Lines lines={quote.lines} totals={quote.totals} t={t} lang={lang} />
          <a href={`/quote/${encodeURIComponent(token)}/pdf?lang=${lang}`} className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
            {t.quote.pdf} ↓
          </a>
        </section>

        <section className="mt-8" aria-live="polite">
          {answered === "accepted" ? (
            <Notice tone="good">{fill(t.quote.thanksAccepted, { company })}</Notice>
          ) : answered === "declined" ? (
            <Notice>{fill(t.quote.thanksDeclined, { company })}</Notice>
          ) : quote.status === "accepted" ? (
            <Notice tone="good">{fill(t.quote.accepted, { date: formatDate(quote.acceptedAt, lang), by, company })}</Notice>
          ) : quote.status === "declined" ? (
            <Notice>{fill(t.quote.declined, { date: formatDate(quote.declinedAt, lang) })}</Notice>
          ) : quote.expired ? (
            <Notice tone="warn">{fill(t.quote.expired, { date: formatDate(quote.validUntil, lang), company })}</Notice>
          ) : (
            <QuoteAnswer t={t} token={token} />
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Notice({ children, tone }) {
  const look = tone === "good" ? "bg-emerald-50 text-emerald-900" : tone === "warn" ? "bg-amber-50 text-amber-900" : "bg-slate-100 text-slate-800";
  return <p className={`rounded-xl px-5 py-4 ${look}`}>{children}</p>;
}
