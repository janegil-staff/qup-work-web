// src/lib/office.js
// For the office's pages and actions: who is signed in, calling the API as them, and
// error texts that know the office's error codes.

import { redirect } from "next/navigation";
import { api, errorText } from "./api.js";
import { accessToken, getLang } from "./session.js";

/** The signed-in user and company, the token, and the texts; to sign-in without a session. */
export async function office() {
  const [token, { lang, t }] = await Promise.all([accessToken(), getLang()]);
  if (!token) redirect("/login?next=/app");
  let me;
  try {
    me = await api("/me", { token });
  } catch (err) {
    if (err.status === 401) redirect("/login?next=/app");
    throw err;
  }
  return { ...me, token, lang, t, o: t.office, call: (path, options = {}) => api(path, { ...options, token }) };
}

/** The text for an API error, the office's codes first. */
export const officeError = (t, err) => t.office.errors[err?.code] ?? errorText(t, err);

/** All pages of a list (up to `max` items). */
export async function allPages(call, path, key, { limit = 100, max = 500 } = {}) {
  const items = [];
  for (let page = 1; items.length < max; page++) {
    const sep = path.includes("?") ? "&" : "?";
    const data = await call(`${path}${sep}limit=${limit}&page=${page}`);
    items.push(...data[key]);
    if (items.length >= data.total || !data[key].length) break;
  }
  return items;
}
