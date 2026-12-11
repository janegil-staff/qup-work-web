// src/lib/tokens.js
// When a sign-in token runs out, read from the token itself (it is not checked here – the
// API checks it). Used to give cookies the right lifetime.

/** Seconds since 1970 when the JWT expires, or null. */
export function tokenExpiry(token) {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    return typeof json.exp === "number" ? json.exp : null;
  } catch {
    return null;
  }
}

/** Seconds a cookie should live: until the token expires, less a margin; at least 0. */
export function cookieAge(token, nowSeconds = Math.floor(Date.now() / 1000), margin = 30) {
  const exp = tokenExpiry(token);
  return exp ? Math.max(0, exp - nowSeconds - margin) : 0;
}

/** The role in an access token, without asking the API. */
export function tokenRole(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    return payload.role ?? null;
  } catch {
    return null;
  }
}
