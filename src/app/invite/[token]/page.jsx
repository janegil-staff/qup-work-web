// src/app/invite/[token]/page.jsx
// The link in the invite email: choose a password. Workers then get the app; the office the web app.
import { getLang } from "@/lib/session";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { InviteForm } from "./InviteForm";

export async function generateMetadata() {
  const { t } = await getLang();
  return { title: t.invite.titleUnknown, robots: { index: false } };
}

export default async function InvitePage({ params }) {
  const { token } = await params;
  const { t } = await getLang();
  return (
    <>
      <SiteHeader simple />
      <main className="mx-auto w-full max-w-md px-4 py-12">
        <h1 className="text-3xl font-bold tracking-tight">{t.invite.titleUnknown}</h1>
        <p className="mt-2 text-slate-600">{t.invite.lead}</p>
        <InviteForm t={t} token={token} />
      </main>
      <SiteFooter />
    </>
  );
}
