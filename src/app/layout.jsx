// src/app/layout.jsx
import "./globals.css";
import { getLang } from "@/lib/session";

export async function generateMetadata() {
  const { t } = await getLang();
  return { title: { default: t.meta.title, template: "%s · Qup Work" }, description: t.meta.description };
}

export default async function RootLayout({ children }) {
  const { lang } = await getLang();
  return (
    <html lang={lang === "en" ? "en" : "nb"}>
      <body className="min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
