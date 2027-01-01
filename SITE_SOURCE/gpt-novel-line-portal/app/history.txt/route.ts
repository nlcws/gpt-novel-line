import { historyText } from "../history/data";

export async function GET() {
  return new Response(historyText(), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
