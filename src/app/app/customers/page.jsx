// src/app/app/customers/page.jsx
import Link from "next/link";
import { office } from "@/lib/office";
import { ButtonLink, Empty, PageHeader, Pager } from "@/components/office";

const LIMIT = 25;

export default async function Customers({ searchParams }) {
  const sp = await searchParams;
  const { o, call } = await office();
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const archived = sp.archived === "true";
  const page = Math.max(1, Number(sp.page) || 1);
  const params = new URLSearchParams({ limit: String(LIMIT), page: String(page), archived: String(archived) });
  if (q) params.set("q", q);
  const { customers, total } = await call(`/customers?${params}`);
  return (
    <>
      <PageHeader title={o.customers.title}>
        <ButtonLink href="/app/customers/new">{o.customers.new}</ButtonLink>
      </PageHeader>
      <form className="mb-4 flex flex-wrap items-center gap-3" role="search">
        <input name="q" defaultValue={q} placeholder={o.customers.searchPlaceholder} aria-label={o.common.search} className="min-h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 sm:max-w-sm" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="archived" value="true" defaultChecked={archived} className="accent-brand" /> {o.customers.showArchived}
        </label>
        <button type="submit" className="min-h-10 rounded-lg border border-slate-300 bg-white px-4 font-medium hover:bg-slate-50">{o.common.search}</button>
      </form>
      {customers.length ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{o.customers.name}</th>
                <th scope="col" className="px-4 py-2 font-medium">{o.customers.contact}</th>
                <th scope="col" className="hidden px-4 py-2 font-medium md:table-cell">{o.customers.address}</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-2">
                    <Link href={`/app/customers/${c.id}`} className="font-medium hover:text-brand">{c.name}</Link>
                    {c.type === "business" ? <span className="ml-2 text-xs text-slate-500">{o.customers.business}</span> : null}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{[c.email, c.phone].filter(Boolean).join(" · ")}</td>
                  <td className="hidden px-4 py-2 text-slate-600 md:table-cell">{[c.address?.street, c.address?.city].filter(Boolean).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>{o.customers.empty}</Empty>
      )}
      <Pager page={page} limit={LIMIT} total={total} params={{ ...(q ? { q } : {}), ...(archived ? { archived: "true" } : {}) }} path="/app/customers" o={o} />
    </>
  );
}
