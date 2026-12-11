// src/app/app/customers/[id]/page.jsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { allPages, office } from "@/lib/office";
import { formatDate, formatOrgNumber } from "@/lib/format";
import { clock } from "@/lib/time";
import { ButtonLink, Card, Notice, PageHeader, StatusBadge } from "@/components/office";
import { CustomerActions } from "./CustomerActions";

export default async function CustomerPage({ params }) {
  const { id } = await params;
  const { o, lang, call } = await office();
  const data = await call(`/customers/${id}`).catch(() => null);
  if (!data) notFound();
  const { customer: c, jobCount } = data;
  const jobs = jobCount ? await allPages(call, `/jobs?customer=${id}`, "jobs", { max: 200 }) : [];
  const address = [c.address?.street, [c.address?.postalCode, c.address?.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return (
    <>
      <PageHeader title={c.name} back={["/app/customers", o.customers.title]}>
        <ButtonLink href={`/app/jobs/new?customer=${id}`}>{o.customers.newJob}</ButtonLink>
        <ButtonLink href={`/app/quotes/new?customer=${id}`} kind="secondary">{o.quotes.new}</ButtonLink>
        <ButtonLink href={`/app/invoices/new?customer=${id}`} kind="secondary">{o.invoices.new}</ButtonLink>
        <ButtonLink href={`/app/customers/${id}/edit`} kind="secondary">{o.common.edit}</ButtonLink>
      </PageHeader>
      {c.archived ? <Notice tone="warn">{o.customers.archived}</Notice> : null}
      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <Card>
          <h2 className="mb-3 font-semibold">{o.customers.jobs} <span className="text-slate-400">({jobCount})</span></h2>
          {jobs.length ? (
            <ul className="-mx-2">
              {jobs.map((j) => (
                <li key={j.id}>
                  <Link href={`/app/jobs/${j.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
                    <span className="w-24 shrink-0 text-sm text-slate-500 tabular-nums">{j.scheduledStart ? `${formatDate(j.scheduledStart, lang)}` : "–"}</span>
                    <span className="min-w-0 flex-1 truncate font-medium">#{j.number} {j.title} <span className="text-sm font-normal text-slate-500">{clock(j.scheduledStart)}</span></span>
                    <StatusBadge status={j.status} o={o} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">{o.customers.noJobs}</p>
          )}
        </Card>
        <div className="space-y-5">
          <Card>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-slate-500">{o.customers.type}</dt><dd>{o.customers[c.type ?? "private"]}{c.orgNumber ? ` · ${o.customers.orgNumber} ${formatOrgNumber(c.orgNumber)}` : ""}</dd></div>
              {c.contactPerson ? <div><dt className="text-slate-500">{o.customers.contactPerson}</dt><dd>{c.contactPerson}</dd></div> : null}
              {c.email ? <div><dt className="text-slate-500">{o.customers.email}</dt><dd><a href={`mailto:${c.email}`} className="text-brand hover:underline">{c.email}</a></dd></div> : null}
              {c.phone ? <div><dt className="text-slate-500">{o.customers.phone}</dt><dd><a href={`tel:${c.phone.replace(/\s/g, "")}`} className="text-brand hover:underline">{c.phone}</a></dd></div> : null}
              {address ? <div><dt className="text-slate-500">{o.customers.address}</dt><dd>{address}</dd></div> : null}
              <div><dt className="text-slate-500">{o.customers.language}</dt><dd>{c.language === "en" ? "English" : "Norsk"}</dd></div>
              {c.notes ? <div><dt className="text-slate-500">{o.customers.notes}</dt><dd className="whitespace-pre-line">{c.notes}</dd></div> : null}
            </dl>
          </Card>
          <Card>
            <CustomerActions id={id} archived={Boolean(c.archived)} hasJobs={jobCount > 0} o={o} />
          </Card>
        </div>
      </div>
    </>
  );
}
