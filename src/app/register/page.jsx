// src/app/register/page.jsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLang, hasSession } from "@/lib/session";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RegisterForm } from "./RegisterForm";

export async function generateMetadata() {
  const { t } = await getLang();
  return { title: t.register.title };
}

export default async function RegisterPage() {
  if (await hasSession()) redirect("/app");
  const { t } = await getLang();
  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-lg px-4 py-12">
        <h1 className="text-3xl font-bold tracking-tight">{t.register.title}</h1>
        <p className="mt-2 text-slate-600">{t.register.lead}</p>
        <RegisterForm t={t} />
        <p className="mt-6 text-sm text-slate-600">
          {t.register.haveAccount}{" "}
          <Link href="/login" className="font-semibold text-brand hover:underline">
            {t.nav.login}
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
