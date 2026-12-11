// src/lib/session-cookies.js
// The session's cookie names and settings, shared by the pages (session.js) and src/proxy.js.

import { cookieAge } from "./tokens.js";

export const ACCESS = "qw_access";
export const REFRESH = "qw_refresh";

const base = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" };

/** The cookies for a token pair: [name, value, options]. They expire with their tokens. */
export const sessionCookies = (pair) => [
  [ACCESS, pair.accessToken, { ...base, maxAge: cookieAge(pair.accessToken) }],
  [REFRESH, pair.refreshToken, { ...base, maxAge: cookieAge(pair.refreshToken) }],
];
