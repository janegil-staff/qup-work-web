// src/app/actions.js
// Server actions: every form on the site posts here. They call the API from the server and
// keep the session in httpOnly cookies.
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, errorText } from "@/lib/api";
import { endSession, getLang, startSession } from "@/lib/session";
import { LANG_COOKIE, LANGS } from "@/lib/i18n";

const value = (form, name) => String(form.get(name) ?? "").trim();
/** Only paths on this site, so ?next= can't send anyone elsewhere. */
const safeNext = (next) => (typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/app");

export async function setLanguage(lang) {
  if (!LANGS.includes(lang)) return;
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}

export async function register(_prev, form) {
  const { t } = await getLang();
  if (form.get("terms") !== "on") return { error: t.errors.terms, values: Object.fromEntries(form) };
  const orgNumber = value(form, "orgNumber");
  const phone = value(form, "phone");
  try {
    const session = await api("/auth/register", {
      method: "POST",
      body: {
        companyName: value(form, "companyName"),
        name: value(form, "name"),
        email: value(form, "email"),
        password: String(form.get("password") ?? ""),
        ...(orgNumber ? { orgNumber } : {}),
        ...(phone ? { phone } : {}),
      },
    });
    await startSession(session);
  } catch (err) {
    const { password, ...values } = Object.fromEntries(form);
    return { error: errorText(t, err), fields: (err.details ?? []).map((d) => d.path), values };
  }
  redirect("/app");
}

export async function login(_prev, form) {
  const { t } = await getLang();
  try {
    const session = await api("/auth/login", { method: "POST", body: { email: value(form, "email"), password: String(form.get("password") ?? "") } });
    await startSession(session);
  } catch (err) {
    return { error: errorText(t, err), values: { email: value(form, "email") } };
  }
  redirect(safeNext(value(form, "next")));
}

export async function logout() {
  await endSession();
  redirect("/");
}

export async function acceptInvite(_prev, form) {
  const { t } = await getLang();
  const name = value(form, "name");
  let session;
  try {
    session = await api("/auth/accept-invite", { method: "POST", body: { token: value(form, "token"), password: String(form.get("password") ?? ""), ...(name ? { name } : {}) } });
  } catch (err) {
    return { error: errorText(t, err) };
  }
  // workers use the app; the office goes on to the web app
  if (session.user.role === "worker") {
    const params = new URLSearchParams({ name: session.user.name, email: session.user.email });
    redirect(`/welcome?${params}`);
  }
  await startSession(session);
  redirect("/app");
}

export async function answerQuote(_prev, form) {
  const { t } = await getLang();
  const token = value(form, "token");
  const accept = form.get("answer") === "accept";
  try {
    await api(`/quote/${encodeURIComponent(token)}/${accept ? "accept" : "decline"}`, {
      method: "POST",
      body: accept ? { name: value(form, "name") } : value(form, "reason") ? { reason: value(form, "reason") } : {},
    });
  } catch (err) {
    return { error: errorText(t, err) };
  }
  redirect(`/quote/${encodeURIComponent(token)}?answered=${accept ? "accepted" : "declined"}`);
}

export async function payByCard(_prev, form) {
  const { t } = await getLang();
  const token = value(form, "token");
  let url;
  try {
    ({ url } = await api(`/pay/${encodeURIComponent(token)}/checkout`, { method: "POST", body: {} }));
  } catch (err) {
    return { error: errorText(t, err) };
  }
  redirect(url);
}
