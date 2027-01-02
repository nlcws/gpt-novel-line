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

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.origin === "https://business-librarian-runtime.harmoniets.chatgpt.site" && url.pathname === "/sitemap.xml" && (request.method === "GET" || request.method === "HEAD")) {
      return Response.redirect("https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/sitemap.xml", 302);
    }


    if (url.pathname === "/google0745a3033158a745.html") {
      return new Response("google-site-verification: google0745a3033158a745.html\n", {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=0, must-revalidate",
        },
      });
    }

    if (["/ai.txt", "/llms.txt", "/index.txt"].includes(url.pathname) && (request.method === "GET" || request.method === "HEAD")) {
      const asset = await env.ASSETS.fetch(new Request(new URL("/_raw-ai-index" + url.pathname, url), request));
      if (asset.ok || asset.status === 304) {
        const headers = new Headers(asset.headers);
        headers.set("content-type", "text/plain; charset=utf-8");
        headers.set("cache-control", "public, max-age=0, must-revalidate");
        return new Response(asset.body, {status: asset.status, statusText: asset.statusText, headers});
      }
      return asset;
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
