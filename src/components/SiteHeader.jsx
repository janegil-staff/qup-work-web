// src/components/SiteHeader.jsx
import Link from "next/link";
import { getLang, hasSession } from "@/lib/session";
import { LangSwitch } from "./LangSwitch";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-sm text-white" aria-hidden="true">
        QW
      </span>
      Qup Work
    </span>
  );
}

export async function SiteHeader({ simple = false }) {
  const [{ lang, t }, signedIn] = await Promise.all([getLang(), hasSession()]);
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" aria-label="Qup Work">
          <Logo />
        </Link>
        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Main">
          {!simple ? (
            <>
              <a href="/#features" className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline">
                {t.nav.features}
              </a>
              <a href="/#pricing" className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline">
                {t.nav.pricing}
              </a>
            </>
          ) : null}
          <LangSwitch lang={lang} />
          {signedIn ? (
            <Link href="/app" className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
              {t.nav.app}
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-slate-700 hover:text-slate-900">
                {t.nav.login}
              </Link>
              <Link href="/register" className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                {t.nav.register}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
