// src/app/app/invoices/new/page.jsx
// First who to invoice, then what: ?customer=, and optionally ?job= and ?quote= ticked in advance.
import { allPages, office } from "@/lib/office";
import { createInvoice } from "../../money-actions";
import { InvoiceForm } from "@/components/InvoiceForm";
import { Card, Empty, PageHeader } from "@/components/office";

const id = (v) => (typeof v === "string" && /^[a-f0-9]{24}$/i.test(v) ? v : undefined);

export default async function NewInvoice({ searchParams }) {
  const sp = await searchParams;
  const { o, lang, company, call } = await office();
  const I = o.invoices;
  const customerId = id(sp.customer);

  if (!customerId) {
    const customers = await allPages(call, "/customers", "customers", { max: 1000 });
    return (
      <>
        <PageHeader title={I.new} back={["/app/invoices", I.title]} />
        {customers.length ? (
          <Card className="max-w-xl">
            <form method="get" className="space-y-4">
              <label htmlFor="f-customer" className="block text-sm font-medium text-slate-700">{I.chooseCustomer}</label>
              <select id="f-customer" name="customer" required defaultValue="" className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                <option value="" disabled>{o.jobs.chooseCustomer}</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button type="submit" className="inline-flex min-h-12 items-center rounded-lg bg-brand px-5 font-semibold text-white hover:bg-brand-dark">{I.next} →</button>
            </form>
          </Card>
        ) : (
          <Empty>{o.quotes.noCustomers}</Empty>
        )}
      </>
    );
  }

  const [{ customer }, jobs, quotes] = await Promise.all([
    call(`/customers/${customerId}`),
    allPages(call, `/jobs?status=done&customer=${customerId}`, "jobs", { max: 200 }),
    allPages(call, `/quotes?status=accepted&customer=${customerId}`, "quotes", { max: 100 }),
  ]);
  const job = id(sp.job);
  return (
    <>
      <PageHeader title={`${I.new} · ${customer.name}`} back={["/app/invoices/new", I.chooseCustomer]} />
      <InvoiceForm
        action={createInvoice}
        o={o}
        lang={lang}
        customerId={customerId}
        jobs={jobs}
        quotes={quotes}
        chosenJobs={job ? [job] : []}
        chosenQuote={id(sp.quote) ?? ""}
        vatRegistered={company.invoiceSettings?.vatRegistered !== false}
        termsDays={company.invoiceSettings?.paymentTermsDays ?? 14}
        submitLabel={I.create}
      />
    </>
  );
}
