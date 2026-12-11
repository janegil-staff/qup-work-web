// src/app/app/page.jsx
// The office's start page: today's jobs, what is under way, and what still needs a time.
import Link from "next/link";
import { allPages, office } from "@/lib/office";
import { fill, formatDate, kr } from "@/lib/format";
import { clock, daysRange, todayOslo } from "@/lib/time";
import { ButtonLink, Card, Notice, PageHeader, StatusBadge } from "@/components/office";

function JobLine({ job, o }) {
  return (
    <li>
      <Link href={`/app/jobs/${job.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
        <span className="w-12 shrink-0 text-sm text-slate-500 tabular-nums">{clock(job.scheduledStart) || "–"}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">#{job.number} {job.title}</span>
          <span className="block truncate text-sm text-slate-500">{[job.customer?.name, job.assignees?.map((p) => p.name).join(", ")].filter(Boolean).join(" · ")}</span>
        </span>
        <StatusBadge status={job.status} o={o} />
      </Link>
    </li>
  );
}

function List({ title, jobs, o, empty }) {
  return (
    <Card>
      <h2 className="mb-2 font-semibold">{title} <span className="text-slate-400">({jobs.length})</span></h2>
      {jobs.length ? <ul className="-mx-2">{jobs.map((j) => <JobLine key={j.id} job={j} o={o} />)}</ul> : <p className="text-sm text-slate-500">{empty}</p>}
    </Card>
  );
}

export default async function Overview() {
  const { user, o, lang, call } = await office();
  const today = todayOslo();
  const { from, to } = daysRange(today, today);
  const [todayJobs, running, drafts, billing, overdue] = await Promise.all([
    allPages(call, `/jobs?status=scheduled,in_progress,done&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, "jobs"),
    allPages(call, "/jobs?status=in_progress", "jobs"),
    allPages(call, "/jobs?status=draft", "jobs"),
    call("/billing").then((r) => r.billing).catch(() => null),
    call("/invoices?status=overdue&limit=10").then((r) => r.invoices).catch(() => []),
  ]);
  return (
    <>
      <PageHeader title={o.overview.title}>
        <ButtonLink href="/app/jobs/new">{o.overview.newJob}</ButtonLink>
        <ButtonLink href="/app/customers/new" kind="secondary">{o.overview.newCustomer}</ButtonLink>
        <ButtonLink href="/app/people" kind="secondary">{o.overview.invite}</ButtonLink>
      </PageHeader>
      {billing?.plan === "trial" || (billing && !billing.access) ? (
        <Notice tone={billing.access ? "info" : "warn"}>
          {billing.access ? fill(o.overview.trial, { days: billing.trialDaysLeft }) : o.overview.trialOver}{" "}
          <Link href="/app/settings/billing" className="font-semibold underline">{o.settings.billing} →</Link>
        </Notice>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-2">
        <List title={o.overview.today} jobs={todayJobs} o={o} empty={o.overview.noneToday} />
        <List title={o.overview.inProgress} jobs={running} o={o} empty={o.overview.nothing} />
        <List title={o.overview.unscheduled} jobs={drafts.filter((j) => !j.scheduledStart)} o={o} empty={o.overview.nothing} />
        {overdue.length ? (
          <Card>
            <h2 className="mb-2 font-semibold">{o.invoices.overdue} <span className="text-slate-400">({overdue.length})</span></h2>
            <ul className="-mx-2">
              {overdue.map((i) => (
                <li key={i.id}>
                  <Link href={`/app/invoices/${i.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
                    <span className="min-w-0 flex-1 truncate"><span className="font-medium">#{i.number}</span> {i.customer?.name}</span>
                    <span className="text-sm text-red-700">{formatDate(i.dueDate, lang)}</span>
                    <span className="w-28 text-right tabular-nums">{kr(i.totals.gross, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
      <p className="sr-only">{user.name}</p>
    </>
  );
}
