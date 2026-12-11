// src/app/app/customers/[id]/edit/page.jsx
import { notFound } from "next/navigation";
import { office } from "@/lib/office";
import { updateCustomer } from "../../../actions";
import { CustomerForm } from "@/components/CustomerForm";
import { PageHeader } from "@/components/office";

export default async function EditCustomer({ params }) {
  const { id } = await params;
  const { o, call } = await office();
  const data = await call(`/customers/${id}`).catch(() => null);
  if (!data) notFound();
  return (
    <>
      <PageHeader title={o.customers.edit} back={[`/app/customers/${id}`, data.customer.name]} />
      <CustomerForm action={updateCustomer.bind(null, id)} o={o} customer={data.customer} submitLabel={o.common.save} />
    </>
  );
}
