// src/app/app/jobs/[id]/JobActions.jsx
// Moving a job along (the same rules as the API), its report, and deleting it.
"use client";

import { useActionState, useState } from "react";
import { changeJobStatus, deleteJob, sendReport } from "../../actions";
import { ActionButton } from "@/components/ActionButton";
import { Field, FormError, Submit } from "@/components/Form";
import { fill } from "@/lib/format";

// what the office can do from each status, in the order they are shown
const MOVES = {
  draft: [["scheduled", "schedule", "primary"], ["cancelled", "cancel"]],
  scheduled: [["in_progress", "start", "primary"], ["draft", "toDraft"], ["cancelled", "cancel"]],
  in_progress: [["done", "finish", "primary"], ["scheduled", "toScheduled"], ["cancelled", "cancel"]],
  done: [["in_progress", "reopen"]],
  cancelled: [["draft", "toDraftAgain"]],
  invoiced: [],
};

export function JobActions({ job, o, canSend, lang }) {
  const [cancelling, setCancelling] = useState(false);
  const [cancelState, cancelAction] = useActionState(changeJobStatus.bind(null, job.id, "cancelled"), null);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {MOVES[job.status].map(([status, label, kind]) =>
          status === "cancelled" ? (
            <button key={status} type="button" onClick={() => setCancelling(true)} className="inline-flex min-h-10 items-center rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50">
              {o.jobs.actions.cancel}
            </button>
          ) : (
            <ActionButton key={status} kind={kind ?? "secondary"} action={() => changeJobStatus(job.id, status, null, null)}>
              {o.jobs.actions[label]}
            </ActionButton>
          ),
        )}
      </div>
      {cancelling && !cancelState?.done ? (
        <form action={cancelAction} className="space-y-3 rounded-lg bg-red-50 p-3">
          <Field label={o.jobs.cancelReason} name="reason" required maxLength={500} autoFocus />
          <FormError>{cancelState?.error}</FormError>
          <div className="flex gap-2">
            <Submit kind="danger">{o.jobs.actions.cancel}</Submit>
            <button type="button" onClick={() => setCancelling(false)} className="text-sm text-slate-600 underline">{o.common.cancel}</button>
          </div>
        </form>
      ) : null}

      <div className="space-y-2 border-t border-slate-100 pt-4">
        <a href={`/app/jobs/${job.id}/report?lang=${lang}`} className="block text-sm font-semibold text-brand hover:underline">{o.jobs.report} ↓</a>
        {canSend ? (
          <ActionButton action={() => sendReport(job.id)} done={(r) => fill(o.jobs.reportSent, { email: r.sentTo })}>
            {o.jobs.sendReport}
          </ActionButton>
        ) : null}
      </div>

      {job.status === "draft" || job.status === "cancelled" ? (
        <div className="border-t border-slate-100 pt-4">
          <ActionButton kind="danger" confirm={o.common.confirm} action={() => deleteJob(job.id)}>{o.jobs.delete}</ActionButton>
          <p className="mt-1 text-xs text-slate-500">{o.jobs.deleteNote}</p>
        </div>
      ) : null}
    </div>
  );
}
