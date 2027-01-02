/** Stable public search URL. GPT Sites remain an optional display destination. */
const GIT_PUBLIC_ROOT = "https://nlcws.github.io/gpt-novel-line/";
export function publicCanonical(slug: string, pathname = "/"): string {
  const path = pathname.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, "");
  return GIT_PUBLIC_ROOT + slug + "/" + (path ? path + "/" : "");
}
export const publicSearchSitemap = GIT_PUBLIC_ROOT + "sitemap.xml";
