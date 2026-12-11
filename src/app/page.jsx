// src/app/page.jsx
// The front page: what Qup Work is, how it works, what it costs, and the apps.
import Link from "next/link";
import { getLang } from "@/lib/session";
import { fill } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AppButtons } from "@/components/AppButtons";

const PRICE = process.env.QUPWORK_PRICE || "499";

export default async function Home() {
  const { t } = await getLang();
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-gradient-to-b from-brand-soft to-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
            <p className="text-sm font-semibold tracking-wide text-brand uppercase">{t.hero.kicker}</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">{t.hero.title}</h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-600">{t.hero.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/register" className="rounded-lg bg-brand px-6 py-3 text-base font-semibold text-white shadow hover:bg-brand-dark">
                {t.hero.cta}
              </Link>
              <a href="#how" className="text-base font-semibold text-brand hover:underline">
                {t.hero.secondary} →
              </a>
            </div>
            <p className="mt-3 text-sm text-slate-500">{t.hero.ctaNote}</p>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold tracking-tight">{t.how.title}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {t.how.steps.map(([title, text], i) => (
              <li key={title} className="rounded-xl border border-slate-200 p-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-bold text-white" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-3xl font-bold tracking-tight">{t.features.title}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {t.features.items.map(([title, text]) => (
                <div key={title} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16">
          <div className="mx-auto max-w-md rounded-2xl border-2 border-brand p-8 text-center">
            <h2 className="text-2xl font-bold">{t.pricing.title}</h2>
            <p className="mt-4 text-5xl font-extrabold">{fill(t.pricing.price, { price: PRICE })}</p>
            <p className="mt-1 text-slate-500">{t.pricing.per}</p>
            <ul className="mt-6 space-y-2 text-left">
              {t.pricing.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="text-brand" aria-hidden="true">✓</span>
                  {p}
                </li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
              {t.pricing.cta}
            </Link>
          </div>
        </section>

        <section className="bg-slate-900 text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold">{t.apps.title}</h2>
              <p className="mt-2 text-slate-300">{t.apps.lead}</p>
            </div>
            <AppButtons t={t} dark />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
