// src/app/app/people/PeopleParts.jsx
"use client";

import { useCountedAction } from "@/components/useCountedAction";
import { invitePerson, reinvitePerson, removeInvite, updatePerson } from "../actions";
import { ActionButton } from "@/components/ActionButton";
import { Field, FormError, Submit } from "@/components/Form";
import { fill } from "@/lib/format";

export function InviteForm({ o }) {
  // a new, empty form after each invite; the typed values kept after an error
  const [state, action, round] = useCountedAction(invitePerson);
  const select = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 shadow-sm";
  return (
    <form key={round} action={action} className="space-y-3">
      <Field label={o.people.name} name="name" required maxLength={120} defaultValue={state?.error ? state.values?.name : undefined} />
      <Field label={o.people.email} name="email" type="email" required defaultValue={state?.error ? state.values?.email : undefined} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="f-role" className="mb-1 block text-sm font-medium text-slate-700">{o.people.role}</label>
          <select id="f-role" name="role" defaultValue={state?.error ? state.values?.role : "worker"} className={select}>
            <option value="worker">{o.roles.worker}</option>
            <option value="office">{o.roles.office}</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-language" className="mb-1 block text-sm font-medium text-slate-700">{o.people.language}</label>
          <select id="f-language" name="language" defaultValue={state?.error ? state.values?.language : "nb"} className={select}>
            <option value="nb">Norsk</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
      <FormError>{state?.error}</FormError>
      {state?.invited ? <p role="status" className="text-sm text-emerald-700">{fill(o.people.invited, { email: state.invited })}</p> : null}
      <Submit className="w-full">{o.people.send}</Submit>
    </form>
  );
}

export function PersonActions({ person, isOwner, o }) {
  if (person.status === "invited") {
    return (
      <div className="flex flex-wrap gap-2">
        <ActionButton action={() => reinvitePerson(person.id)} done={(r) => fill(o.people.resent, { email: r.invited })}>{o.people.resend}</ActionButton>
        <ActionButton kind="danger" confirm={o.common.confirm} action={() => removeInvite(person.id)}>{o.people.removeInvite}</ActionButton>
      </div>
    );
  }
  if (!isOwner || person.role === "owner") return null;
  return (
    <div className="flex flex-wrap gap-2">
      {person.status === "active" ? (
        <>
          <ActionButton action={() => updatePerson(person.id, { role: person.role === "worker" ? "office" : "worker" })}>
            {person.role === "worker" ? o.people.makeOffice : o.people.makeWorker}
          </ActionButton>
          <ActionButton kind="danger" confirm={o.common.confirm} action={() => updatePerson(person.id, { status: "disabled" })}>{o.people.disable}</ActionButton>
        </>
      ) : (
        <ActionButton action={() => updatePerson(person.id, { status: "active" })}>{o.people.enable}</ActionButton>
      )}
    </div>
  );
}
