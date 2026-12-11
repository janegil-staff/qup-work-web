// src/app/app/customers/[id]/CustomerActions.jsx
"use client";

import { deleteCustomer, setCustomerArchived } from "../../actions";
import { ActionButton } from "@/components/ActionButton";

export function CustomerActions({ id, archived, hasJobs, o }) {
  return (
    <div className="space-y-3">
      <ActionButton action={() => setCustomerArchived(id, !archived)}>{archived ? o.customers.unarchive : o.customers.archive}</ActionButton>
      <div>
        <ActionButton kind="danger" confirm={o.common.confirm} action={() => deleteCustomer(id)}>{o.customers.delete}</ActionButton>
        {hasJobs ? <p className="mt-1 text-xs text-slate-500">{o.customers.deleteNote}</p> : null}
      </div>
    </div>
  );
}
