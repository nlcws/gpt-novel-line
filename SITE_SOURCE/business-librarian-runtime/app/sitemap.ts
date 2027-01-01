import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://business-librarian-runtime.harmoniets.chatgpt.site/",
      lastModified: new Date("2026-12-31"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
