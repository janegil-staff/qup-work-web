// src/app/login/page.jsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLang, hasSession } from "@/lib/session";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LoginForm } from "./LoginForm";

export async function generateMetadata() {
  const { t } = await getLang();
  return { title: t.login.title };
}

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  if (await hasSession()) redirect("/app");
  const { t } = await getLang();
  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-md px-4 py-12">
        <h1 className="text-3xl font-bold tracking-tight">{t.login.title}</h1>
        <p className="mt-2 text-slate-600">{t.login.workerNote}</p>
        <LoginForm t={t} next={typeof next === "string" ? next : ""} />
        <p className="mt-6 text-sm text-slate-600">
          {t.login.noAccount}{" "}
          <Link href="/register" className="font-semibold text-brand hover:underline">
            {t.nav.register}
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
