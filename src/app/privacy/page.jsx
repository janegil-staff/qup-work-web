// src/app/privacy/page.jsx
import { getLang } from "@/lib/session";
import { PRIVACY } from "@/lib/privacy";
import { fill } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "post@qupwork.no";

export async function generateMetadata() {
  const { t } = await getLang();
  return { title: t.privacy.title };
}

export default async function PrivacyPage() {
  const { lang, t } = await getLang();
  const policy = PRIVACY[lang] ?? PRIVACY.nb;
  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold tracking-tight">{t.privacy.title}</h1>
        <p className="mt-2 text-sm text-slate-500">{policy.updated}</p>
        {policy.sections.map(([heading, paragraphs]) => (
          <section key={heading} className="mt-8">
            <h2 className="text-xl font-semibold">{heading}</h2>
            {paragraphs.map((p) => (
              <p key={p.slice(0, 40)} className="mt-2 leading-relaxed text-slate-700">
                {fill(p, { contact: CONTACT })}
              </p>
            ))}
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
