const textIndexes = import.meta.glob("../../index-data/*/texts-index.json", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const body = textIndexes[`../../index-data/${slug}/texts-index.json`];

  if (typeof body !== "string") {
    return new Response("Not Found", {
      status: 404,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  return new Response(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
