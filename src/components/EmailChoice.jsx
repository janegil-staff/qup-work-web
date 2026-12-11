// src/components/EmailChoice.jsx
// "Email it to …": ticked when the customer has an address, which can be changed for this once.
"use client";

import { useState } from "react";

export function EmailChoice({ label, email, noEmail }) {
  const [on, setOn] = useState(Boolean(email));
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <input type="checkbox" name="email" checked={on} onChange={(e) => setOn(e.target.checked)} className="accent-brand" />
        {label}
      </label>
      {on ? (
        <input type="email" name="to" required={!email} defaultValue={email ?? ""} aria-label={label} className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
      ) : !email ? (
        <p className="text-sm text-slate-500">{noEmail}</p>
      ) : null}
    </div>
  );
}
