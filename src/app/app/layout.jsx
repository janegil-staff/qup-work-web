// src/app/app/layout.jsx
// The office's web app: a sidebar and the page. Workers are shown the app instead.
import Link from "next/link";
import { office } from "@/lib/office";
import { logout } from "@/app/actions";
import { Logo } from "@/components/SiteHeader";
import { LangSwitch } from "@/components/LangSwitch";
import { AppButtons } from "@/components/AppButtons";
import { NavLinks } from "./NavLinks";

export const metadata = { robots: { index: false } };

export default async function OfficeLayout({ children }) {
  const { user, company, lang, t, o } = await office();

  if (user.role === "worker") {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-16 text-center">
        <Logo />
        <h1 className="mt-8 text-2xl font-bold">{o.overview.workerTitle}</h1>
        <p className="mt-3 text-slate-600">{o.overview.workerLead}</p>
        <div className="mt-8 flex justify-center">
          <AppButtons t={t} />
        </div>
        <form action={logout} className="mt-10">
          <button type="submit" className="text-sm text-slate-600 underline">{o.nav.signOut}</button>
        </form>
      </main>
    );
  }

  const links = [
    ["/app", o.nav.overview],
    ["/app/plan", o.nav.plan],
    ["/app/jobs", o.nav.jobs],
    ["/app/customers", o.nav.customers],
    ["/app/quotes", o.nav.quotes],
    ["/app/invoices", o.nav.invoices],
    ["/app/people", o.nav.people],
    ["/app/settings", o.nav.settings],
  ];
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 md:flex-row">
      <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <Link href="/app" aria-label="Qup Work">
            <Logo />
          </Link>
        </div>
        <p className="hidden px-4 pb-2 text-sm font-medium text-slate-500 md:block">{company?.name}</p>
        <NavLinks links={links} label={o.nav.menu} />
        <div className="hidden px-4 py-4 md:absolute md:bottom-0 md:block md:w-60">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="text-xs text-slate-500">{o.roles[user.role]}</p>
          <div className="mt-3 flex items-center gap-3">
            <LangSwitch lang={lang} />
            <form action={logout}>
              <button type="submit" className="text-sm text-slate-600 underline hover:text-slate-900">{o.nav.signOut}</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
