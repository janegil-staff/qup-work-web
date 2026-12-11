// src/app/app/invoices/page.jsx
import Link from "next/link";
import { allPages, office } from "@/lib/office";
import { formatDate, kr } from "@/lib/format";
import { ButtonLink, DocBadge, Empty, PageHeader, Pager, invoiceState } from "@/components/office";

const STATES = ["draft", "sent", "overdue", "paid", "credited"];
const LIMIT = 25;

export default async function Invoices({ searchParams }) {
  const sp = await searchParams;
  const { o, lang, call } = await office();
  const status = STATES.includes(sp.status) ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const params = new URLSearchParams({ limit: String(LIMIT), page: String(page) });
  if (status) params.set("status", status);
  const [{ invoices, total }, open] = await Promise.all([call(`/invoices?${params}`), allPages(call, "/invoices?status=sent&type=invoice", "invoices", { max: 1000 })]);
  const I = o.invoices;
  const sum = (list) => list.reduce((s, i) => s + (i.totals?.gross ?? 0), 0);
  const overdue = open.filter((i) => i.overdue);

  return (
    <>
      <PageHeader title={I.title}>
        <ButtonLink href="/app/invoices/new">{I.new}</ButtonLink>
      </PageHeader>
      <dl className="mb-5 flex flex-wrap gap-4">
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-3"><dt className="text-sm text-slate-500">{I.sumOpen}</dt><dd className="text-xl font-bold tabular-nums">{kr(sum(open), lang)}</dd></div>
        <div className={`rounded-xl border px-5 py-3 ${overdue.length ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"}`}><dt className="text-sm text-slate-500">{I.sumOverdue} ({overdue.length})</dt><dd className="text-xl font-bold tabular-nums">{kr(sum(overdue), lang)}</dd></div>
      </dl>
      <nav aria-label={I.status} className="mb-4 flex flex-wrap gap-2">
        {["", ...STATES].map((s) => (
          <Link key={s || "all"} href={s ? `/app/invoices?status=${s}` : "/app/invoices"} aria-current={s === status ? "page" : undefined} className={`rounded-full px-3 py-1 text-sm font-medium ${s === status ? "bg-brand text-white" : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>
            {s ? o.invoiceStatus[s] : o.common.all}
          </Link>
        ))}
      </nav>
      {invoices.length ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{I.number}</th>
                <th scope="col" className="px-4 py-2 font-medium">{I.customer}</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">{I.amount}</th>
                <th scope="col" className="hidden px-4 py-2 font-medium sm:table-cell">{I.date}</th>
                <th scope="col" className="hidden px-4 py-2 font-medium md:table-cell">{I.due}</th>
                <th scope="col" className="px-4 py-2 font-medium">{I.status}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-2 whitespace-nowrap">
                    <Link href={`/app/invoices/${i.id}`} className="font-medium hover:text-brand">{i.number ? `#${i.number}` : I.draftNumber}</Link>
                    {i.type === "credit" ? <span className="ml-2 text-xs text-violet-700">{I.credit}</span> : null}
                  </td>
                  <td className="px-4 py-2">{i.customer?.name}</td>
                  <td className="px-4 py-2 text-right tabular-nums whitespace-nowrap">{kr(i.totals?.gross ?? 0, lang)}</td>
                  <td className="hidden px-4 py-2 sm:table-cell">{formatDate(i.issueDate ?? i.createdAt, lang)}</td>
                  <td className="hidden px-4 py-2 md:table-cell">{i.dueDate ? formatDate(i.dueDate, lang) : "–"}</td>
                  <td className="px-4 py-2"><DocBadge state={invoiceState(i)} names={o.invoiceStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>{I.empty}</Empty>
      )}
      <Pager page={page} limit={LIMIT} total={total} params={status ? { status } : {}} path="/app/invoices" o={o} />
    </>
  );
}
