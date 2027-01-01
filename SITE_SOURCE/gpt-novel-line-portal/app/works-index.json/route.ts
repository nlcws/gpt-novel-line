const worksIndex = import.meta.glob("../site-data/works-index.json", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

export async function GET() {
  return new Response(worksIndex["../site-data/works-index.json"], {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
