// src/components/LangSwitch.jsx
"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLanguage } from "@/app/actions";

export function LangSwitch({ lang }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const other = lang === "en" ? "nb" : "en";
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => (await setLanguage(other), router.refresh()))}
      className="rounded-full border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      aria-label={other === "en" ? "Switch to English" : "Bytt til norsk"}
    >
      {other === "en" ? "English" : "Norsk"}
    </button>
  );
}
