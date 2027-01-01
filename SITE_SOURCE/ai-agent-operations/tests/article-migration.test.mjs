import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";

const articles = JSON.parse(await readFile(new URL("../app/articles/content.json", import.meta.url), "utf8"));
const compact = (text) => text.replace(/\s+/g, "");
const decode = (html) => html.replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot|apos|#x[0-9a-f]+|#\d+);/gi, (_, entity) => {
  const known = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  return known[entity] ?? String.fromCodePoint(entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10));
});

test("migrated articles render their complete source body and retain the source canonical", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  for (const article of articles) {
    const response = await worker.fetch(new Request(`http://localhost/articles/${article.slug}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, article.slug);
    const html = await response.text();
    const headers=[...html.matchAll(/<header class="site-header shared-local-header"/g)];
    assert.equal(headers.length,1,article.slug);
    assert.ok(headers[0].index<html.indexOf("<main"),article.slug+" root header");
    assert.ok(html.includes(`<link rel="canonical" href="${article.url}"`), article.slug);
    const body = html.match(/<article class="article-prose">([\s\S]*?)<\/article>/)?.[1];
    assert.ok(body, `missing body: ${article.slug}`);
    assert.equal(compact(decode(body)), compact(article.bodyText), `source text changed: ${article.slug}`);
    assert.equal(createHash("sha256").update(article.bodyText).digest("hex"), article.bodySha256);
    assert.ok(!JSON.stringify(article.nodes).includes("[MaxDepth]"));
    const raw = await readFile(new URL(`../public/articles/${article.slug}.txt`, import.meta.url), "utf8");
    assert.ok(raw.includes(article.bodyText));
    assert.ok(html.includes(`/articles/${article.slug}.txt`));
    if (article.scopeNote) assert.ok(html.includes(article.scopeNote), `missing scope: ${article.slug}`);
    if (article.seriesId) {
      for (const other of articles.filter((a) => a.seriesId === article.seriesId)) {
        assert.ok(html.includes(`/articles/${other.slug}`), `series navigation: ${article.slug} to ${other.slug}`);
      }
    }
    for (const image of article.imageRefs) assert.ok(body.includes(image.src.replace(/&/g, "&amp;")), `missing source image: ${article.slug}`);
  }
  const shelf = await worker.fetch(new Request("http://localhost/articles", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(shelf.status, 200);
  const html = await shelf.text();
  for (const a of articles) assert.ok(html.includes(`/articles/${a.slug}`));
  for (const group of new Set(articles.map((a) => a.group))) assert.ok(html.includes(`id="${group}"`));
  const missing = await worker.fetch(new Request("http://localhost/articles/no-such-article", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(missing.status, 404);
});
