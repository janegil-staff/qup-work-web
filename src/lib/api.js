// src/lib/api.js
// Calls qupwork-api from the website's server. The browser never talks to the API itself,
// so the API's address stays private and no CORS is needed.

export const API_URL = `${(process.env.API_URL || "http://localhost:4000").replace(/\/$/, "")}/api`;

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * The visitor's IP and the shared key, so the API's limits count each visitor on their own
 * (all calls come from this server's IP). Without WEB_SERVER_KEY, nothing is sent.
 * @param {string} [ip] given by src/proxy.js, which can't read the request's headers itself
 */
async function visitorHeaders(ip) {
  const key = process.env.WEB_SERVER_KEY;
  if (!key) return {};
  if (!ip) {
    try {
      const { headers } = await import("next/headers");
      const h = await headers();
      ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();
    } catch {
      return {};
    }
  }
  return ip ? { "x-qupwork-client-ip": ip, "x-qupwork-web-key": key } : {};
}

/** The visitor's IP from a request's headers (for src/proxy.js). */
export const ipFrom = (headers) => (headers.get("x-forwarded-for")?.split(",")[0] ?? headers.get("x-real-ip") ?? "").trim();

/** → the answer's JSON; throws ApiError (status 0 when the API can't be reached). */
export async function api(path, { method = "GET", body, token, headers, clientIp } = {}) {
  const visitor = await visitorHeaders(clientIp);
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      cache: "no-store",
      headers: {
        accept: "application/json",
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...visitor,
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "OFFLINE", "The API can't be reached");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error?.code ?? `HTTP_${res.status}`, data?.error?.message ?? `Request failed (${res.status})`, data?.error?.details);
  return data;
}

/** A PDF (or other file) from the API, passed on as a Response. */
export async function apiFile(path, { token } = {}) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store", headers: token ? { authorization: `Bearer ${token}` } : {} }).catch(() => null);
  if (!res?.ok) return new Response("Not found", { status: res?.status ?? 502 });
  return new Response(res.body, {
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/pdf",
      "content-disposition": res.headers.get("content-disposition") ?? "inline",
      "cache-control": "private, no-store",
    },
  });
}

/** The text to show for an error from the API. */
export function errorText(dict, err) {
  if (err?.status === 0) return dict.errors.offline;
  return dict.errors[err?.code] ?? (err?.code === "INVALID_INPUT" ? dict.errors.invalid : dict.errors.generic);
}
