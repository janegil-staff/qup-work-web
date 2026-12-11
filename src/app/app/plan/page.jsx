// src/app/app/plan/page.jsx
// The week: a row for each person, a column for each day, the jobs in between.
// An empty cell makes a new job for that person on that day. ?week= any day of the week.
import Link from "next/link";
import { allPages, office } from "@/lib/office";
import { fill, localeFor } from "@/lib/format";
import { addDays, clock, daysRange, placeJobs, todayOslo, weekDays, weekNumber, weekStart } from "@/lib/time";
import { ButtonLink, PageHeader, statusLook } from "@/components/office";

const MAX_IN_CELL = 3;

export default async function Plan({ searchParams }) {
  const sp = await searchParams;
  const { o, lang, call } = await office();
  const today = todayOslo();
  const monday = weekStart(typeof sp.week === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.week) ? sp.week : today);
  const days = weekDays(monday);
  const { from, to } = daysRange(days[0], days[6]);

  const [jobs, drafts, { users }] = await Promise.all([
    allPages(call, `/jobs?status=draft,scheduled,in_progress,done,invoiced&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, "jobs"),
    allPages(call, "/jobs?status=draft", "jobs", { max: 200 }),
    call("/users"),
  ]);
  const cells = placeJobs(jobs, days);
  // workers first; the office too if they are on a job this week
  const busy = new Set(jobs.flatMap((j) => (j.assignees ?? []).map((p) => p.id)));
  const people = users
    .filter((u) => (u.status === "active" && u.role === "worker") || busy.has(u.id))
    .sort((a, b) => (a.role === "worker" ? 0 : 1) - (b.role === "worker" ? 0 : 1) || a.name.localeCompare(b.name, "nb"));
  const rows = [...people.map((p) => ({ id: p.id, name: p.name })), ...(days.some((d) => cells.has(`|${d}`)) ? [{ id: "", name: o.plan.nobody }] : [])];
  const dayName = new Intl.DateTimeFormat(localeFor(lang), { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" });
  const label = (day) => dayName.format(new Date(`${day}T12:00:00Z`));
  const unscheduled = drafts.filter((j) => !j.scheduledStart);

  return (
    <>
      <PageHeader title={`${o.plan.title} · ${fill(o.plan.week, { week: weekNumber(monday) })}`}>
        <ButtonLink href={`/app/plan?week=${addDays(monday, -7)}`} kind="secondary">← {o.common.prev}</ButtonLink>
        <ButtonLink href="/app/plan" kind="secondary">{o.plan.thisWeek}</ButtonLink>
        <ButtonLink href={`/app/plan?week=${addDays(monday, 7)}`} kind="secondary">{o.common.next} →</ButtonLink>
      </PageHeader>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[56rem] table-fixed border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th scope="col" className="sticky left-0 z-10 w-36 bg-slate-50 px-3 py-2 text-left font-medium text-slate-500">{o.plan.person}</th>
              {days.map((d) => (
                <th key={d} scope="col" className={`px-2 py-2 text-left font-medium ${d === today ? "text-brand" : "text-slate-500"}`}>
                  {label(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((person) => (
              <tr key={person.id || "nobody"} className="border-b border-slate-100 last:border-0">
                <th scope="row" className={`sticky left-0 z-10 bg-white px-3 py-2 text-left align-top font-medium ${person.id ? "" : "text-slate-500 italic"}`}>{person.name}</th>
                {days.map((d) => {
                  const list = cells.get(`${person.id}|${d}`) ?? [];
                  const newHref = `/app/jobs/new?start=${d}T08:00${person.id ? `&person=${person.id}` : ""}`;
                  return (
                    <td key={d} className={`group h-20 border-l border-slate-100 p-1 align-top ${d === today ? "bg-brand-soft/40" : ""}`}>
                      <div className="space-y-1">
                        {list.slice(0, MAX_IN_CELL).map((j) => (
                          <Link key={j.id} href={`/app/jobs/${j.id}`} className={`block truncate rounded px-1.5 py-1 text-xs font-medium ${statusLook(j.status)}`} title={`#${j.number} ${j.title} · ${j.customer?.name ?? ""}`}>
                            <span className="tabular-nums">{clock(j.scheduledStart)}</span> {j.title}
                          </Link>
                        ))}
                        {list.length > MAX_IN_CELL ? <span className="block px-1.5 text-xs text-slate-500">{fill(o.plan.more, { count: list.length - MAX_IN_CELL })}</span> : null}
                        <Link href={newHref} aria-label={`${o.plan.add}: ${person.name}, ${label(d)}`} className="block rounded px-1.5 py-0.5 text-xs text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-brand">
                          +
                        </Link>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-6">
        <h2 className="mb-2 font-semibold">{o.plan.unscheduled} <span className="text-slate-400">({unscheduled.length})</span></h2>
        {unscheduled.length ? (
          <ul className="flex flex-wrap gap-2">
            {unscheduled.map((j) => (
              <li key={j.id}>
                <Link href={`/app/jobs/${j.id}/edit`} className="block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm hover:border-brand">
                  <span className="font-medium">#{j.number} {j.title}</span>
                  <span className="block text-xs text-slate-500">{j.customer?.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">{o.plan.noUnscheduled}</p>
        )}
      </section>
    </>
  );
}
