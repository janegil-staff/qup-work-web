// src/app/app/jobs/[id]/report/route.js
// The job report PDF, fetched from the API as the signed-in user.
import { apiFile } from "@/lib/api";
import { accessToken } from "@/lib/session";

export async function GET(request, { params }) {
  const { id } = await params;
  const token = await accessToken();
  if (!token) return new Response("Sign in first", { status: 401 });
  const lang = new URL(request.url).searchParams.get("lang") === "en" ? "en" : "nb";
  return apiFile(`/jobs/${encodeURIComponent(id)}/report.pdf?lang=${lang}`, { token });
}
