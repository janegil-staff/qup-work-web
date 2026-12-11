// src/app/app/settings/SettingsTabs.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SettingsTabs({ tabs, label }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200">
      {tabs.map(([href, text]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${path === href ? "border-brand text-brand" : "border-transparent text-slate-600 hover:text-slate-900"}`}>
          {text}
        </Link>
      ))}
    </nav>
  );
}
