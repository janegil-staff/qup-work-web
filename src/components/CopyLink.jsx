// src/components/CopyLink.jsx
// A link the office can copy and share with the customer (when there is no email, say).
"use client";

import { useState } from "react";

export function CopyLink({ url, label, copyText, copiedText }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-slate-700">{label}</p>
      <div className="flex gap-2">
        <input readOnly value={url} aria-label={label} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700" />
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              /* the field can still be selected and copied by hand */
            }
          }}
          className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold hover:bg-slate-50"
        >
          {copied ? copiedText : copyText}
        </button>
      </div>
      <a href={url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-slate-500 underline">{url.replace(/^https?:\/\//, "")}</a>
    </div>
  );
}
