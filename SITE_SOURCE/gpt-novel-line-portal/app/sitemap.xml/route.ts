const sitemap = import.meta.glob("../site-data/sitemap.xml", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

export async function GET() {
  return new Response(sitemap["../site-data/sitemap.xml"], {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
