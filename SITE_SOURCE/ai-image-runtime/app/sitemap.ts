import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{
    url: "https://ai-image-runtime.harmoniets.chatgpt.site/",
    lastModified: new Date("2026-12-31T00:00:00Z"),
    changeFrequency: "monthly",
    priority: 1,
  }];
}
