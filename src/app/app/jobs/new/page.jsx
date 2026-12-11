// src/app/app/jobs/new/page.jsx
// A new job; ?customer=, ?start= (YYYY-MM-DDTHH:mm) and ?person= fill it in (from the planner).
import { office } from "@/lib/office";
import { createJob } from "../../actions";
import { formChoices } from "../people";
import { JobForm } from "@/components/JobForm";
import { Empty, PageHeader } from "@/components/office";

const local = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? v : undefined);

export default async function NewJob({ searchParams }) {
  const sp = await searchParams;
  const { o, call } = await office();
  const { customers, people } = await formChoices(call);
  const start = local(sp.start);
  const end = start ? `${start.slice(0, 11)}${String(Math.min(23, Number(start.slice(11, 13)) + 4)).padStart(2, "0")}:${start.slice(14)}` : undefined;
  return (
    <>
      <PageHeader title={o.jobs.new} back={["/app/jobs", o.jobs.title]} />
      {customers.length ? (
        <JobForm action={createJob} o={o} customers={customers} people={people} initial={{ customer: sp.customer, start, end, person: sp.person }} submitLabel={o.jobs.create} />
      ) : (
        <Empty>{o.jobs.noCustomers}</Empty>
      )}
    </>
  );
}
