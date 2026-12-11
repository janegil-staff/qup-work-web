// src/app/app/jobs/[id]/page.jsx
// One job for the office: details, moving it along, and the work done on it.
import Link from "next/link";
import { notFound } from "next/navigation";
import { office } from "@/lib/office";
import { fill, formatDate, formatQuantity } from "@/lib/format";
import { clock, isoToOslo } from "@/lib/time";
import { ButtonLink, Card, Notice, PageHeader, StatusBadge } from "@/components/office";
import { JobActions } from "./JobActions";

const hm = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

export default async function JobPage({ params, searchParams }) {
  const { id } = await params;
  const { w } = await searchParams;
  const { o, lang, user, call } = await office();
  const data = await call(`/jobs/${id}`).catch((err) => (err.status === 404 ? null : Promise.reject(err)));
  if (!data) notFound();
  const { job } = data;
  const { workspace: ws } = await call(`/jobs/${id}/workspace`).catch(() => ({ workspace: null }));
  const when = (iso) => (iso ? `${formatDate(iso, lang)} ${clock(iso)}` : "");
  const a = job.address ?? {};
  const address = [a.street, [a.postalCode, a.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const names = new Map((job.assignees ?? []).map((p) => [p.id, p.name]));
  // double bookings from creating or changing the job: "userId:number,…"
  const warnings = typeof w === "string" ? w.split(",").map((x) => x.split(":")).filter(([u, n]) => u && n) : [];
  const hasWork = ws && (ws.checklist.length || ws.hours.entries.length || ws.materials.length || ws.notes.length || ws.photos.length || ws.signature);

  return (
    <>
      <PageHeader title={`#${job.number} ${job.title}`} back={["/app/jobs", o.jobs.title]}>
        {job.status === "done" && user.role !== "worker" ? <ButtonLink href={`/app/invoices/new?customer=${job.customer?.id}&job=${id}`}>{o.invoices.forJob}</ButtonLink> : null}
        {job.status !== "invoiced" ? <ButtonLink href={`/app/jobs/${id}/edit`} kind="secondary">{o.common.edit}</ButtonLink> : null}
      </PageHeader>
      {warnings.map(([u, n]) => (
        <Notice key={`${u}${n}`} tone="warn">{fill(o.jobs.doubleBooked, { name: names.get(u) ?? "?", number: n })}</Notice>
      ))}
      {job.status === "cancelled" && job.cancelReason ? <Notice tone="warn">{fill(o.jobs.cancelled, { reason: job.cancelReason })}</Notice> : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Card>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <div><dt className="text-sm text-slate-500">{o.jobs.status}</dt><dd className="mt-1"><StatusBadge status={job.status} o={o} /></dd></div>
              <div><dt className="text-sm text-slate-500">{o.jobs.when}</dt><dd>{job.scheduledStart ? `${when(job.scheduledStart)}${job.scheduledEnd ? ` – ${isoToOslo(job.scheduledEnd).slice(0, 10) === isoToOslo(job.scheduledStart).slice(0, 10) ? clock(job.scheduledEnd) : when(job.scheduledEnd)}` : ""}` : <span className="text-slate-400">{o.jobs.noTime}</span>}</dd></div>
              <div><dt className="text-sm text-slate-500">{o.jobs.customer}</dt><dd><Link href={`/app/customers/${job.customer?.id}`} className="font-medium text-brand hover:underline">{job.customer?.name}</Link>{job.customer?.phone ? <span className="block text-sm text-slate-500">{job.customer.phone}</span> : null}</dd></div>
              <div><dt className="text-sm text-slate-500">{o.jobs.where}</dt><dd>{address || "–"}</dd></div>
              <div><dt className="text-sm text-slate-500">{o.jobs.people}</dt><dd>{job.assignees?.length ? job.assignees.map((p) => p.name).join(", ") : "–"}</dd></div>
              <div><dt className="text-sm text-slate-500">{o.jobs.priority}</dt><dd>{o.priority[job.priority ?? "normal"]}</dd></div>
            </dl>
            {job.description ? <p className="mt-4 whitespace-pre-line border-t border-slate-100 pt-4 text-slate-700">{job.description}</p> : null}
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-semibold">{o.jobs.work}</h2>
            {!hasWork ? (
              <p className="text-sm text-slate-500">{o.jobs.noWork}</p>
            ) : (
              <div className="space-y-6">
                {ws.checklist.length ? (
                  <section>
                    <h3 className="font-medium">{o.jobs.checklist} <span className="text-slate-400">({ws.checklistDone}/{ws.checklist.length})</span></h3>
                    <ul className="mt-2 space-y-1">
                      {ws.checklist.map((c) => (
                        <li key={c.id} className="flex gap-2 text-sm">
                          <span aria-hidden="true">{c.done ? "✅" : "⬜"}</span>
                          <span className={c.done ? "text-slate-500 line-through" : ""}>{c.text}</span>
                          {c.done && c.doneBy ? <span className="text-slate-400">· {fill(o.jobs.doneBy, { name: c.doneBy.name ?? "", time: when(c.doneAt) })}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {ws.hours.entries.length ? (
                  <section>
                    <h3 className="font-medium">{o.jobs.hours} <span className="text-slate-400">({o.jobs.total} {hm(ws.hours.totalMinutes)})</span></h3>
                    <table className="mt-2 w-full text-sm">
                      <tbody>
                        {ws.hours.entries.map((h) => (
                          <tr key={h.id} className="border-b border-slate-100 last:border-0">
                            <td className="py-1 pr-3">{h.date ? formatDate(`${h.date}T12:00:00Z`, lang) : ""}</td>
                            <td className="py-1 pr-3">{h.user?.name}</td>
                            <td className="py-1 pr-3 text-slate-500">{h.note}</td>
                            <td className="py-1 text-right tabular-nums">{hm(h.minutes)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                ) : null}
                {ws.materials.length ? (
                  <section>
                    <h3 className="font-medium">{o.jobs.materials}</h3>
                    <ul className="mt-2 space-y-1 text-sm">
                      {ws.materials.map((m) => <li key={m.id}>{formatQuantity(m.quantity ?? 0, lang)} {m.unit} {m.name}{m.note ? <span className="text-slate-500"> – {m.note}</span> : null}</li>)}
                    </ul>
                  </section>
                ) : null}
                {ws.notes.length ? (
                  <section>
                    <h3 className="font-medium">{o.jobs.notes}</h3>
                    <ul className="mt-2 space-y-3 text-sm">
                      {ws.notes.map((n) => (
                        <li key={n.id}><span className="text-slate-500">{[n.author?.name, when(n.createdAt)].filter(Boolean).join(" · ")}</span><p className="whitespace-pre-line">{n.text}</p></li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {ws.photos.length ? (
                  <section>
                    <h3 className="font-medium">{o.jobs.photos} <span className="text-slate-400">({ws.photos.length})</span></h3>
                    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {ws.photos.map((p) =>
                        p.thumbUrl ? (
                          <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden rounded-lg bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.thumbUrl} alt={p.caption || o.jobs.photos} className="h-full w-full object-cover" loading="lazy" />
                          </a>
                        ) : null,
                      )}
                    </div>
                  </section>
                ) : null}
                <section>
                  <h3 className="font-medium">{o.jobs.signature}</h3>
                  {ws.signature ? (
                    <div className="mt-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ws.signature.image} alt={o.jobs.signature} className="h-24 rounded border border-slate-200 bg-white p-2" />
                      <p className="mt-1 text-sm text-slate-500">{fill(o.jobs.signedBy, { name: ws.signature.signedBy ?? "", time: when(ws.signature.signedAt) })}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">{o.jobs.notSigned}</p>
                  )}
                </section>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <JobActions job={job} o={o} canSend={user.role !== "worker"} lang={lang} />
          </Card>
          <Card>
            <h2 className="mb-2 font-semibold">{o.jobs.history}</h2>
            <ol className="space-y-1 text-sm">
              {(job.history ?? []).map((h, i) => (
                <li key={i} className="flex justify-between gap-2"><span>{o.status[h.status] ?? h.status}{h.note ? <span className="text-slate-500"> – {h.note}</span> : null}</span><span className="shrink-0 text-slate-500">{when(h.at)}</span></li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
