const textBodies = import.meta.glob("../../../text-data/*/*.txt", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

type RouteContext = {
  params: Promise<{
    slug: string;
    file: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug, file } = await context.params;
  const key = `../../../text-data/${slug}/${file}`;
  const body = textBodies[key];

  if (typeof body !== "string") {
    return new Response("Not Found", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
