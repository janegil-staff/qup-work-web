// src/app/app/quotes/[id]/pdf/route.js — the quote as PDF, also drafts, fetched as the signed-in user
import { apiFile } from "@/lib/api";
import { accessToken } from "@/lib/session";

export async function GET(request, { params }) {
  const { id } = await params;
  const token = await accessToken();
  if (!token) return new Response("Sign in first", { status: 401 });
  const lang = new URL(request.url).searchParams.get("lang") === "en" ? "en" : "nb";
  return apiFile(`/quotes/${encodeURIComponent(id)}/pdf?lang=${lang}`, { token });
}
