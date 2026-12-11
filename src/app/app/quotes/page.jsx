// src/app/app/quotes/page.jsx
import Link from "next/link";
import { office } from "@/lib/office";
import { formatDate, kr } from "@/lib/format";
import { ButtonLink, DocBadge, Empty, PageHeader, Pager, quoteState } from "@/components/office";

const STATES = ["draft", "sent", "accepted", "declined", "expired"];
const LIMIT = 25;

export default async function Quotes({ searchParams }) {
  const sp = await searchParams;
  const { o, lang, call } = await office();
  const status = STATES.includes(sp.status) ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const params = new URLSearchParams({ limit: String(LIMIT), page: String(page) });
  if (status) params.set("status", status);
  const { quotes, total } = await call(`/quotes?${params}`);
  const Q = o.quotes;
  return (
    <>
      <PageHeader title={Q.title}>
        <ButtonLink href="/app/quotes/new">{Q.new}</ButtonLink>
      </PageHeader>
      <nav aria-label={Q.status} className="mb-4 flex flex-wrap gap-2">
        {["", ...STATES].map((s) => (
          <Link key={s || "all"} href={s ? `/app/quotes?status=${s}` : "/app/quotes"} aria-current={s === status ? "page" : undefined} className={`rounded-full px-3 py-1 text-sm font-medium ${s === status ? "bg-brand text-white" : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>
            {s ? o.quoteStatus[s] : o.common.all}
          </Link>
        ))}
      </nav>
      {quotes.length ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{Q.number}</th>
                <th scope="col" className="px-4 py-2 font-medium">{Q.titleLabel.replace("?", "")}</th>
                <th scope="col" className="hidden px-4 py-2 font-medium md:table-cell">{Q.customer}</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">{Q.total}</th>
                <th scope="col" className="hidden px-4 py-2 font-medium sm:table-cell">{Q.date}</th>
                <th scope="col" className="px-4 py-2 font-medium">{Q.status}</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-2 text-slate-500 tabular-nums">{q.number ? `#${q.number}` : "–"}</td>
                  <td className="px-4 py-2"><Link href={`/app/quotes/${q.id}`} className="font-medium hover:text-brand">{q.title}</Link></td>
                  <td className="hidden px-4 py-2 md:table-cell">{q.customer?.name}</td>
                  <td className="px-4 py-2 text-right tabular-nums whitespace-nowrap">{kr(q.totals?.gross ?? 0, lang)}</td>
                  <td className="hidden px-4 py-2 sm:table-cell">{formatDate(q.issueDate ?? q.createdAt, lang)}</td>
                  <td className="px-4 py-2"><DocBadge state={quoteState(q)} names={o.quoteStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>{Q.empty}</Empty>
      )}
      <Pager page={page} limit={LIMIT} total={total} params={status ? { status } : {}} path="/app/quotes" o={o} />
    </>
  );
}
