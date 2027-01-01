const workIndexes = import.meta.glob("../../index-data/*/index.txt", {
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
  const body = workIndexes[`../../index-data/${slug}/index.txt`];

  if (typeof body !== "string") {
    return new Response("Not Found", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  const header = [
    "# ROLE: INDEX_TXT",
    "# SITE: GPT_NOVEL_LINE_PORTAL",
    `# WORK_SLUG: ${slug}`,
    "# CONTENT_TYPE: work_index",
    "# DO_NOT_TREAT_AS_BODY: true",
    "",
  ].join("\n");

  return new Response(`${header}${body}`, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
