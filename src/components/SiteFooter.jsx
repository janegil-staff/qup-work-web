// src/components/SiteFooter.jsx
import Link from "next/link";
import { getLang } from "@/lib/session";

export async function SiteFooter() {
  const { t } = await getLang();
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500">
        <span>© {new Date().getFullYear()} {t.footer.company}</span>
        <nav className="flex gap-4" aria-label="Footer">
          <Link href="/privacy" className="hover:text-slate-800">
            {t.footer.privacy}
          </Link>
          <a href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || "post@qupwork.no"}`} className="hover:text-slate-800">
            {t.footer.contact}
          </a>
        </nav>
      </div>
    </footer>
  );
}
