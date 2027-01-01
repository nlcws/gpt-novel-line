import { aiIndexText } from "../ai-index-text";

export async function GET() {
  return new Response(aiIndexText, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
