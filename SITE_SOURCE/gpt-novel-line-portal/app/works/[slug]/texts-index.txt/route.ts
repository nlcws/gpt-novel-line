const textIndexes = import.meta.glob("../../index-data/*/texts-index.txt", {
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
  const body = textIndexes[`../../index-data/${slug}/texts-index.txt`];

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
    "# ROLE: TEXTS_INDEX_TXT",
    "# SITE: GPT_NOVEL_LINE_PORTAL",
    `# WORK_SLUG: ${slug}`,
    "# CONTENT_TYPE: text_body_index",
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
