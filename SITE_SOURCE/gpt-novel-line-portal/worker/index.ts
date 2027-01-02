/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import { publicGatewayResponse } from "./public-gateway";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

const utf8TextContentTypes: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

async function fetchUtf8TextAsset(request: Request, env: Env, pathname: string): Promise<Response | null> {
  const extension = Object.keys(utf8TextContentTypes).find((suffix) => pathname.endsWith(suffix));

  if (!extension) {
    return null;
  }

  const assetResponse = await env.ASSETS.fetch(request);

  if (assetResponse.status === 404) {
    return null;
  }

  const headers = new Headers(assetResponse.headers);
  headers.set("content-type", utf8TextContentTypes[extension]);

  return new Response(assetResponse.body, {
    status: assetResponse.status,
    statusText: assetResponse.statusText,
    headers,
  });
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.origin === "https://gpt-novel-line-portal.harmoniets.chatgpt.site" && url.pathname === "/sitemap.xml" && (request.method === "GET" || request.method === "HEAD")) {
      return Response.redirect("https://nlcws.github.io/gpt-novel-line/gpt-novel-line-portal/sitemap.xml", 302);
    }


    if (url.pathname === "/google0745a3033158a745.html") {
      return new Response("google-site-verification: google0745a3033158a745.html\n", {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=0, must-revalidate",
        },
      });
    }

    const utf8TextAsset = await fetchUtf8TextAsset(request, env, url.pathname);

    if (utf8TextAsset) {
      return utf8TextAsset;
    }

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    return publicGatewayResponse(request, await handler.fetch(request, env, ctx), ["/"]);
  },
};

export default worker;
