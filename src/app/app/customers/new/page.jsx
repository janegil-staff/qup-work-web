// src/app/app/customers/new/page.jsx
import { office } from "@/lib/office";
import { createCustomer } from "../../actions";
import { CustomerForm } from "@/components/CustomerForm";
import { PageHeader } from "@/components/office";

export default async function NewCustomer() {
  const { o } = await office();
  return (
    <>
      <PageHeader title={o.customers.new} back={["/app/customers", o.customers.title]} />
      <CustomerForm action={createCustomer} o={o} submitLabel={o.customers.create} />
    </>
  );
}
