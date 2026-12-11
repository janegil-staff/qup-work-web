// src/app/app/NavLinks.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ links, label }) {
  const path = usePathname();
  const active = (href) => (href === "/app" ? path === "/app" : path.startsWith(href));
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:px-2">
      {links.map(([href, text]) => (
        <Link
          key={href}
          href={href}
          aria-current={active(href) ? "page" : undefined}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${active(href) ? "bg-brand-soft text-brand" : "text-slate-700 hover:bg-slate-100"}`}
        >
          {text}
        </Link>
      ))}
    </nav>
  );
}
