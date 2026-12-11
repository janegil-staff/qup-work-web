// src/app/app/invoices/[id]/edit/page.jsx — drafts only
import { notFound, redirect } from "next/navigation";
import { office } from "@/lib/office";
import { updateInvoice } from "../../../money-actions";
import { InvoiceForm } from "@/components/InvoiceForm";
import { PageHeader } from "@/components/office";

export default async function EditInvoice({ params }) {
  const { id } = await params;
  const { o, lang, company, call } = await office();
  const data = await call(`/invoices/${id}`).catch(() => null);
  if (!data) notFound();
  if (data.invoice.status !== "draft") redirect(`/app/invoices/${id}`);
  return (
    <>
      <PageHeader title={o.invoices.edit} back={[`/app/invoices/${id}`, data.invoice.customer.name]} />
      <InvoiceForm action={updateInvoice.bind(null, id)} o={o} lang={lang} invoice={data.invoice} vatRegistered={company.invoiceSettings?.vatRegistered !== false} termsDays={company.invoiceSettings?.paymentTermsDays ?? 14} submitLabel={o.common.save} />
    </>
  );
}
