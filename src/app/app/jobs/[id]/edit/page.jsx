// src/app/app/jobs/[id]/edit/page.jsx
import { notFound } from "next/navigation";
import { office } from "@/lib/office";
import { isoToOslo } from "@/lib/time";
import { updateJob } from "../../../actions";
import { formChoices } from "../../people";
import { JobForm } from "@/components/JobForm";
import { PageHeader } from "@/components/office";

export default async function EditJob({ params }) {
  const { id } = await params;
  const { o, call } = await office();
  const [data, { customers, people }] = await Promise.all([call(`/jobs/${id}`).catch(() => null), formChoices(call)]);
  if (!data) notFound();
  const { job } = data;
  // someone already on the job stays choosable even if turned off since
  const allPeople = [...people, ...(job.assignees ?? []).filter((p) => !people.some((x) => x.id === p.id))];
  return (
    <>
      <PageHeader title={`${o.jobs.edit} #${job.number}`} back={[`/app/jobs/${id}`, `#${job.number}`]} />
      <JobForm
        action={updateJob.bind(null, id)}
        o={o}
        customers={customers.some((c) => c.id === job.customer?.id) ? customers : [job.customer, ...customers]}
        people={allPeople}
        job={job}
        initial={{ start: isoToOslo(job.scheduledStart), end: isoToOslo(job.scheduledEnd) }}
        submitLabel={o.common.save}
      />
    </>
  );
}
