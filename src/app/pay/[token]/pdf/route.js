// src/app/pay/[token]/pdf/route.js
// The invoice's PDF, fetched from the API, so the API's address stays private.
import { apiFile } from "@/lib/api";

export async function GET(request, { params }) {
  const { token } = await params;
  const lang = new URL(request.url).searchParams.get("lang") === "en" ? "en" : "nb";
  return apiFile(`/pay/${encodeURIComponent(token)}/pdf?lang=${lang}`);
}
