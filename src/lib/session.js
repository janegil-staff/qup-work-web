// src/lib/session.js
// The signed-in session lives in two cookies the browser's JavaScript cannot read
// (httpOnly): the short access token and the long refresh token. src/proxy.js renews
// the access token before pages under /app load.

import { cookies, headers } from "next/headers";
import { api } from "./api.js";
import { LANG_COOKIE, dictFor, pickLang } from "./i18n.js";
import { ACCESS, REFRESH, sessionCookies } from "./session-cookies.js";

export { ACCESS, REFRESH, sessionCookies };

/** In a server action or route handler: save the session. */
export async function startSession(pair) {
  const jar = await cookies();
  for (const [name, value, options] of sessionCookies(pair)) jar.set(name, value, options);
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(ACCESS);
  jar.delete(REFRESH);
}

export async function accessToken() {
  return (await cookies()).get(ACCESS)?.value ?? null;
}

export async function hasSession() {
  const jar = await cookies();
  return Boolean(jar.get(ACCESS)?.value || jar.get(REFRESH)?.value);
}

/** { user, company } of whoever is signed in, or null. */
export async function currentUser() {
  const token = await accessToken();
  if (!token) return null;
  return api("/me", { token }).catch(() => null);
}

/** The visitor's language and texts. */
export async function getLang() {
  const [jar, hdrs] = await Promise.all([cookies(), headers()]);
  const lang = pickLang(jar.get(LANG_COOKIE)?.value, hdrs.get("accept-language"));
  return { lang, t: dictFor(lang) };
}
