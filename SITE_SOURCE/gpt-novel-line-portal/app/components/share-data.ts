const publicOrigin = "https://gpt-novel-line-portal.harmoniets.chatgpt.site";
const siteName = "GPT小説執筆ライン ポータル";

export function makePageShare(pathname: string, rawTitle: string, rawDescription = "") {
  const url = new URL(publicOrigin);
  // Deliberately retain only the page path, never preview parameters or fragments.
  url.pathname = pathname.split(/[?#]/, 1)[0] || "/";
  const title = rawTitle.replace(/\s+/g, " ").trim() || siteName;
  const description = rawDescription.replace(/\s+/g, " ").trim();
  const text = description && description !== title ? `${title}\n${description}` : title;
  const intent = new URL("https://x.com/intent/tweet");
  intent.searchParams.set("text", title);
  intent.searchParams.set("url", url.href);
  return { url: url.href, title, description, copyText: `${text}\n${url.href}`, intent: intent.href };
}
