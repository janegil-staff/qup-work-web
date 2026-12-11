// src/app/app/jobs/page.jsx
// All jobs, newest planned first, with search and a status filter.
import Link from "next/link";
import { office } from "@/lib/office";
import { clock } from "@/lib/time";
import { formatDate } from "@/lib/format";
import { ButtonLink, Empty, PageHeader, Pager, StatusBadge } from "@/components/office";

const STATUSES = ["draft", "scheduled", "in_progress", "done", "invoiced", "cancelled"];
const LIMIT = 25;

export default async function Jobs({ searchParams }) {
  const sp = await searchParams;
  const { o, lang, call } = await office();
  const status = STATUSES.includes(sp.status) ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const params = new URLSearchParams({ limit: String(LIMIT), page: String(page) });
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  const { jobs, total } = await call(`/jobs?${params}`);

  return (
    <>
      <PageHeader title={o.jobs.title}>
        <ButtonLink href="/app/jobs/new">{o.jobs.new}</ButtonLink>
      </PageHeader>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder={o.jobs.searchPlaceholder} aria-label={o.common.search} className="min-h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 sm:max-w-sm" />
        <select name="status" defaultValue={status} aria-label={o.jobs.status} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3">
          <option value="">{o.common.all}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{o.status[s]}</option>)}
        </select>
        <button type="submit" className="min-h-10 rounded-lg border border-slate-300 bg-white px-4 font-medium hover:bg-slate-50">{o.common.search}</button>
      </form>
      {jobs.length ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{o.jobs.number}</th>
                <th scope="col" className="px-4 py-2 font-medium">{o.jobs.job}</th>
                <th scope="col" className="hidden px-4 py-2 font-medium md:table-cell">{o.jobs.customer}</th>
                <th scope="col" className="px-4 py-2 font-medium">{o.jobs.time}</th>
                <th scope="col" className="hidden px-4 py-2 font-medium lg:table-cell">{o.jobs.people}</th>
                <th scope="col" className="px-4 py-2 font-medium">{o.jobs.status}</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-2 text-slate-500 tabular-nums">#{j.number}</td>
                  <td className="px-4 py-2"><Link href={`/app/jobs/${j.id}`} className="font-medium text-slate-900 hover:text-brand">{j.title}</Link></td>
                  <td className="hidden px-4 py-2 md:table-cell">{j.customer?.name}</td>
                  <td className="px-4 py-2 whitespace-nowrap tabular-nums">{j.scheduledStart ? `${formatDate(j.scheduledStart, lang)} ${clock(j.scheduledStart)}` : <span className="text-slate-400">{o.jobs.noTime}</span>}</td>
                  <td className="hidden px-4 py-2 lg:table-cell">{j.assignees?.map((p) => p.name).join(", ")}</td>
                  <td className="px-4 py-2"><StatusBadge status={j.status} o={o} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>{o.jobs.empty}</Empty>
      )}
      <Pager page={page} limit={LIMIT} total={total} params={{ ...(q ? { q } : {}), ...(status ? { status } : {}) }} path="/app/jobs" o={o} />
    </>
  );
}
