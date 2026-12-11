// src/app/app/quotes/new/page.jsx — ?customer= picks the customer
import { allPages, office } from "@/lib/office";
import { createQuote } from "../../money-actions";
import { QuoteForm } from "@/components/QuoteForm";
import { Empty, PageHeader } from "@/components/office";

export default async function NewQuote({ searchParams }) {
  const sp = await searchParams;
  const { o, lang, company, call } = await office();
  const customers = (await allPages(call, "/customers", "customers", { max: 1000 })).map((c) => ({ id: c.id, name: c.name }));
  return (
    <>
      <PageHeader title={o.quotes.new} back={["/app/quotes", o.quotes.title]} />
      {customers.length ? (
        <QuoteForm action={createQuote} o={o} lang={lang} customers={customers} initialCustomer={typeof sp.customer === "string" ? sp.customer : undefined} vatRegistered={company.invoiceSettings?.vatRegistered !== false} submitLabel={o.quotes.create} />
      ) : (
        <Empty>{o.quotes.noCustomers}</Empty>
      )}
    </>
  );
}
