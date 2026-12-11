// src/components/office.jsx
// Small pieces for the office's pages.
import Link from "next/link";
import { fill } from "@/lib/format";

export function PageHeader({ title, children, back }) {
  return (
    <div className="mb-6">
      {back ? (
        <Link href={back[0]} className="text-sm font-medium text-slate-500 hover:text-slate-800">
          ← {back[1]}
        </Link>
      ) : null}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <div className="flex flex-wrap gap-2">{children}</div>
      </div>
    </div>
  );
}

export function ButtonLink({ href, children, kind = "primary" }) {
  const look = kind === "primary" ? "bg-brand text-white hover:bg-brand-dark" : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50";
  return (
    <Link href={href} className={`inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold ${look}`}>
      {children}
    </Link>
  );
}

const STATUS_LOOK = {
  draft: "bg-slate-100 text-slate-700",
  scheduled: "bg-blue-100 text-blue-800",
  in_progress: "bg-amber-100 text-amber-800",
  done: "bg-emerald-100 text-emerald-800",
  invoiced: "bg-violet-100 text-violet-800",
  cancelled: "bg-slate-100 text-slate-500 line-through",
};
export const statusLook = (status) => STATUS_LOOK[status] ?? STATUS_LOOK.draft;

export function StatusBadge({ status, o }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${statusLook(status)}`}>{o.status[status] ?? status}</span>;
}

const DOC_LOOK = {
  draft: "bg-slate-100 text-slate-700",
  sent: "bg-blue-100 text-blue-800",
  accepted: "bg-emerald-100 text-emerald-800",
  paid: "bg-emerald-100 text-emerald-800",
  declined: "bg-red-100 text-red-800",
  overdue: "bg-red-100 text-red-800",
  expired: "bg-amber-100 text-amber-800",
  credited: "bg-violet-100 text-violet-800",
};

/** A quote's status as the office sees it: "expired" when sent and past its date. */
export const quoteState = (q) => (q.expired ? "expired" : q.status);
/** An invoice's status as the office sees it: "overdue" when sent and past due. */
export const invoiceState = (i) => (i.overdue ? "overdue" : i.status);

export function DocBadge({ state, names }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${DOC_LOOK[state] ?? DOC_LOOK.draft}`}>{names[state] ?? state}</span>;
}

export function Card({ children, className = "" }) {
  return <section className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}>{children}</section>;
}

export function Empty({ children }) {
  return <p className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-slate-500">{children}</p>;
}

export function Notice({ children, tone = "info" }) {
  const look = tone === "error" ? "bg-red-50 text-red-800" : tone === "warn" ? "bg-amber-50 text-amber-900" : tone === "good" ? "bg-emerald-50 text-emerald-900" : "bg-brand-soft text-slate-800";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`mb-4 rounded-lg px-4 py-3 text-sm ${look}`}>
      {children}
    </p>
  );
}

/** Previous/next links that keep the other search parameters. */
export function Pager({ page, limit, total, params, path, o }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  const href = (p) => `${path}?${new URLSearchParams({ ...params, page: String(p) })}`;
  return (
    <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pages">
      {page > 1 ? <Link href={href(page - 1)} className="font-medium text-brand">← {o.common.prev}</Link> : <span />}
      <span className="text-slate-500">{fill(o.common.page, { page, pages })}</span>
      {page < pages ? <Link href={href(page + 1)} className="font-medium text-brand">{o.common.next} →</Link> : <span />}
    </nav>
  );
}
