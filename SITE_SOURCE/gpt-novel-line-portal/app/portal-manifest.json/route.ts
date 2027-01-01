const portalManifest = import.meta.glob("../site-data/portal-manifest.json", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

export async function GET() {
  return new Response(portalManifest["../site-data/portal-manifest.json"], {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
