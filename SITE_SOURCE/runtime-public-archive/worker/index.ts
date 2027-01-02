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

const removedArchivePaths = new Set([
  "/runtime-archive/downloads/400/021_G_v009_PUBLIC_PATCH.zip",
  "/runtime-archive/downloads/400/000_IC_ZERO_START_v005.zip",
  "/runtime-archive/downloads/400/DS90_PUBLIC_WRITING_PATCH_v004.zip",
  "/runtime-archive/downloads/400/IM80_v012_IMAGE_RUNTIME.zip",
  "/runtime-archive/downloads/400/NW22_v002_6_NLCORE_SHORT_STORY_CANDIDATE_GATE_LOCKED_CLEANED.zip",
  "/runtime-archive/downloads/400/PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v008.zip",
  "/runtime-archive/downloads/400/ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip",
]);

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.origin === "https://runtime-public-archive.harmoniets.chatgpt.site" && url.pathname === "/sitemap.xml" && (request.method === "GET" || request.method === "HEAD")) {
      return Response.redirect("https://nlcws.github.io/gpt-novel-line/runtime-public-archive/sitemap.xml", 302);
    }


    if (removedArchivePaths.has(url.pathname)) {
      return new Response("Not found\n", {
        status: 404,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=0, must-revalidate",
        },
      });
    }

    if (url.pathname === "/google0745a3033158a745.html") {
      return new Response("google-site-verification: google0745a3033158a745.html\n", {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=0, must-revalidate",
        },
      });
    }

    // Preserve the original file bytes; declare the encoding only on text responses.
    if ((/^\/runtime-archive\/content\/[a-f0-9]{16}\.txt$/.test(url.pathname) || ["/llms.txt", "/START_HERE_ONLINE_RUNTIME.txt", "/online-runtime-manifest.txt", "/read-policy.txt", "/runtime-entrypoints.txt", "/runtime-index.txt", "/runtime-family-catalog.txt"].includes(url.pathname)) && (request.method === "GET" || request.method === "HEAD")) {
      const assetUrl = new URL("/_raw-utf8" + url.pathname, url);
      const asset = await env.ASSETS.fetch(new Request(assetUrl, request));
      const type = asset.headers.get("content-type") ?? "";
      if ((asset.ok && /^text\/plain(?:;|$)/i.test(type)) || asset.status === 304) {
        const headers = new Headers(asset.headers);
        headers.set("content-type", "text/plain; charset=utf-8");
        headers.set("cache-control", "public, max-age=0, must-revalidate");
        return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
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
