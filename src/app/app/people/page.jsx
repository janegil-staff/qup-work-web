// src/app/app/people/page.jsx
// Everyone in the company, inviting new people, and (for the owner) roles and turning people off.
import { office } from "@/lib/office";
import { fill, formatDate } from "@/lib/format";
import { Card, PageHeader } from "@/components/office";
import { InviteForm, PersonActions } from "./PeopleParts";

const ORDER = { owner: 0, office: 1, worker: 2 };

export default async function People() {
  const { user, o, lang, call } = await office();
  const { users } = await call("/users");
  users.sort((a, b) => (a.status === "disabled") - (b.status === "disabled") || ORDER[a.role] - ORDER[b.role] || a.name.localeCompare(b.name, "nb"));
  const isOwner = user.role === "owner";
  return (
    <>
      <PageHeader title={o.people.title} />
      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{o.people.name}</th>
                <th scope="col" className="px-4 py-2 font-medium">{o.people.role}</th>
                <th scope="col" className="px-4 py-2 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className={`border-b border-slate-100 align-top last:border-0 ${u.status === "disabled" ? "text-slate-400" : ""}`}>
                  <td className="px-4 py-3">
                    <span className="font-medium">{u.name}</span>
                    {u.id === user.id ? <span className="text-slate-500"> ({o.common.you})</span> : null}
                    <span className="block text-slate-500">{u.email}</span>
                    <span className="block text-xs text-slate-400">
                      {u.status === "active" ? (u.lastLoginAt ? fill(o.people.lastLogin, { time: formatDate(u.lastLoginAt, lang) }) : o.people.never) : o.userStatus[u.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">{o.roles[u.role]}</td>
                  <td className="px-4 py-3">
                    {u.id !== user.id ? <PersonActions person={u} isOwner={isOwner} o={o} /> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-3">
          <Card>
            <h2 className="font-semibold">{o.people.inviteTitle}</h2>
            <p className="mb-4 text-sm text-slate-500">{o.people.inviteLead}</p>
            <InviteForm o={o} />
          </Card>
          {!isOwner ? <p className="text-xs text-slate-500">{o.people.ownerOnly}</p> : null}
        </div>
      </div>
    </>
  );
}
