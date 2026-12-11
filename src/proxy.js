// src/proxy.js
// Before a page under /app: a signed-in visitor whose access token has run out gets a new
// one with the refresh token, for this request and the browser. Without a session, to the
// sign-in page.

import { NextResponse } from "next/server";
import { api, ipFrom } from "./lib/api.js";
import { ACCESS, REFRESH, sessionCookies } from "./lib/session-cookies.js";

export async function proxy(request) {
  const access = request.cookies.get(ACCESS)?.value;
  const refresh = request.cookies.get(REFRESH)?.value;
  if (access) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  if (!refresh) return NextResponse.redirect(login);

  let pair;
  try {
    pair = await api("/auth/refresh", { method: "POST", body: { refreshToken: refresh }, clientIp: ipFrom(request.headers) });
  } catch (err) {
    if (err.status === 0 || err.status >= 500) return NextResponse.next(); // the API is down: the page says so
    const out = NextResponse.redirect(login);
    out.cookies.delete(ACCESS);
    out.cookies.delete(REFRESH);
    return out;
  }
  const cookies = sessionCookies(pair);
  // the page rendering now must see the new token too
  for (const [name, value] of cookies) request.cookies.set(name, value);
  const response = NextResponse.next({ request: { headers: request.headers } });
  for (const [name, value, options] of cookies) response.cookies.set(name, value, options);
  return response;
}

export const config = { matcher: ["/app/:path*"] };
