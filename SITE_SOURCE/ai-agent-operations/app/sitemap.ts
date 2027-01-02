import type { MetadataRoute } from "next";
import { articles, articleOrigin } from "./articles/data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: articleOrigin+"/ai-split-workbench", lastModified: new Date("2027-01-01T00:00:00Z"), changeFrequency:"monthly", priority:0.8 },
    { url: articleOrigin+"/ai-split-workbench/privacy", lastModified: new Date("2027-01-01T00:00:00Z"), changeFrequency:"yearly", priority:0.4 },
    { url: articleOrigin+"/terms", lastModified: new Date("2026-12-31T00:00:00Z"), changeFrequency:"yearly", priority:0.75 },
    { url: articleOrigin+"/public-release-policy", lastModified: new Date("2026-12-31T00:00:00Z"), changeFrequency:"yearly", priority:0.7 },
    { url: articleOrigin+"/site-index.json", lastModified: new Date("2026-12-30T00:00:00Z") },
    { url: articleOrigin+"/education-index.json", lastModified: new Date("2026-12-31T00:00:00Z") },
    { url: articleOrigin+"/education/library", lastModified: new Date("2026-12-31T00:00:00Z"), changeFrequency:"monthly", priority:0.85 },
    { url: articleOrigin+"/education", lastModified: new Date("2026-12-31T00:00:00Z"), changeFrequency:"monthly", priority:0.9 },
    { url: `${articleOrigin}/articles/skill-chain/pw90`, lastModified: new Date("2026-11-03T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${articleOrigin}/articles`, lastModified: new Date("2026-11-28T00:00:00Z"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${articleOrigin}/articles/bottom-up`, lastModified: new Date("2026-12-31T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${articleOrigin}/articles/runtime-factory`, lastModified: new Date("2027-01-02T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
    ...articles.map((a) => ({ url: `${articleOrigin}/articles/${a.slug}`, lastModified: new Date("2026-11-03T00:00:00Z"), changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: "https://ai-agent-operations.harmoniets.chatgpt.site/", lastModified: new Date("2026-12-31T00:00:00Z"), changeFrequency: "monthly", priority: 1 },
    { url: "https://ai-agent-operations.harmoniets.chatgpt.site/continuity-infrastructure", lastModified: new Date("2026-09-07T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
    { url: "https://ai-agent-operations.harmoniets.chatgpt.site/protection-and-custody", lastModified: new Date("2026-09-07T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
    { url: "https://ai-agent-operations.harmoniets.chatgpt.site/file-lifecycle", lastModified: new Date("2026-09-20T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
    { url: "https://ai-agent-operations.harmoniets.chatgpt.site/patches", lastModified: new Date("2026-09-15T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
    { url: "https://ai-agent-operations.harmoniets.chatgpt.site/patches/ds90-public-writing-core", lastModified: new Date("2026-09-15T00:00:00Z"), changeFrequency: "monthly", priority: 0.8 },
  ];
}
