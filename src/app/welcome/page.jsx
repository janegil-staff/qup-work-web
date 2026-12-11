// src/app/welcome/page.jsx
// After a worker accepts an invite: get the app.
import { getLang } from "@/lib/session";
import { fill } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AppButtons } from "@/components/AppButtons";

export const metadata = { robots: { index: false } };

export default async function WelcomePage({ searchParams }) {
  const { name = "", email = "" } = await searchParams;
  const { t } = await getLang();
  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-lg px-4 py-16 text-center">
        <h1 className="text-3xl font-bold tracking-tight">{fill(t.welcome.title, { name: String(name).slice(0, 120) })}</h1>
        <p className="mt-4 text-lg text-slate-600">{fill(t.welcome.worker, { email: String(email).slice(0, 200) })}</p>
        <div className="mt-8 flex justify-center">
          <AppButtons t={t} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
