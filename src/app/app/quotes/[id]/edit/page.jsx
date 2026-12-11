// src/app/app/quotes/[id]/edit/page.jsx — drafts only
import { notFound, redirect } from "next/navigation";
import { office } from "@/lib/office";
import { updateQuote } from "../../../money-actions";
import { QuoteForm } from "@/components/QuoteForm";
import { PageHeader } from "@/components/office";

export default async function EditQuote({ params }) {
  const { id } = await params;
  const { o, lang, company, call } = await office();
  const data = await call(`/quotes/${id}`).catch(() => null);
  if (!data) notFound();
  if (data.quote.status !== "draft") redirect(`/app/quotes/${id}`);
  return (
    <>
      <PageHeader title={o.quotes.edit} back={[`/app/quotes/${id}`, data.quote.title]} />
      <QuoteForm action={updateQuote.bind(null, id)} o={o} lang={lang} quote={data.quote} vatRegistered={company.invoiceSettings?.vatRegistered !== false} submitLabel={o.common.save} />
    </>
  );
}
