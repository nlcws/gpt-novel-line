/** Public page reachability for the Git-hosted entry, with no credentials.
 * Only an explicit HEAD probe on an allowlisted public page gets CORS.
 * The actual app response, not a separate static health file, determines success.
 */
export function publicGatewayResponse(request: Request, response: Response, paths: readonly string[]): Response {
  const url = new URL(request.url);
  if (
    request.method !== "HEAD" ||
    request.headers.get("Origin") !== "https://nlcws.github.io" ||
    url.searchParams.get("__nlc_probe") !== "1" ||
    !paths.includes(url.pathname)
  ) return response;
  const headers = new Headers({
    "Access-Control-Allow-Origin": "https://nlcws.github.io",
    "Access-Control-Expose-Headers": "X-NLC-Public-Page",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  });
  if (response.status === 200 && /^text\/html(?:;|$)/i.test(response.headers.get("Content-Type") || "")) {
    headers.set("X-NLC-Public-Page", "ready");
  }
  return new Response(null, {status:response.status, headers});
}
