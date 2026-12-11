// src/app/not-found.jsx
import Link from "next/link";
import { getLang } from "@/lib/session";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default async function NotFound() {
  const { t } = await getLang();
  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-lg px-4 py-20 text-center">
        <h1 className="text-3xl font-bold">{t.notFound.title}</h1>
        <p className="mt-3 text-slate-600">{t.notFound.lead}</p>
        <Link href="/" className="mt-8 inline-block font-semibold text-brand hover:underline">
          {t.notFound.home}
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
