import assert from "node:assert/strict";
import test from "node:test";
import { stat } from "node:fs/promises";

test("renders the image runtime portal and downloads", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<html lang="ja">/);
  assert.match(html, /絵を出す前に/);
  assert.match(html, /IM80/);
  assert.match(html, /000_IC/);
  assert.match(html, /011_G/);
  assert.match(html, /012_CA/);
  assert.match(html, /v013 CANDIDATE v005/);
  assert.match(html, /ZERO START/);
  assert.match(html, /019_\*/);
  assert.match(html, /PRE_GENERATION_REVIEW/);
  assert.match(html, /ROUGH/);
  assert.match(html, /CANONIZATION/);
  assert.match(html, /CANON_ASSET/);
  assert.match(html, /ILLUSTRATION/);
  assert.match(html, /画像正本だけでは、人物は生きない/);
  assert.match(html, /関連サイト/);
  assert.match(html, /aria-current="page"/);
  for (const [key, content] of [
    ["og:image", "https://ai-image-runtime.harmoniets.chatgpt.site/og-image.png"],
    ["og:image:width", "1200"],
    ["og:image:height", "630"],
    ["twitter:card", "summary_large_image"],
    ["twitter:image", "https://ai-image-runtime.harmoniets.chatgpt.site/og-image.png"],
  ]) {
    const tag = [...html.matchAll(/<meta[^>]+>/g)].map((m) => m[0]).find((meta) => meta.includes(`property="${key}"`) || meta.includes(`name="${key}"`));
    assert.ok(tag?.includes(`content="${content}"`), `${key} should be ${content}`);
  }
  assert.match(html, /<a href="https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\/contact">お問い合わせ<\/a>/);
  assert.doesNotMatch(html, /href="mailto:/);

  assert.match(html, /ai-agent-operations\.harmoniets\.chatgpt\.site/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /<link rel="canonical" href="https:\/\/nlcws\.github\.io\/gpt-novel-line\/ai-image-runtime\/"/);
});

test("publishes AI discovery files", async () => {
  const { readFile } = await import("node:fs/promises");
  for (const name of ["llms.txt", "ai.txt", "index.txt"]) {
    const body = await readFile(new URL(`../public/${name}`, import.meta.url), "utf8");
    assert.match(body, /IM80/);
    assert.match(body, /v013 CANDIDATE v005/);
    assert.match(body, /000_IC/);
    assert.match(body, /011_G|local_image_gate/);
    assert.match(body, /012_CA|canon_asset_shelf/);
    assert.match(body, /019_\*/);
  }
});

test("publishes IM80 zero start downloads", async () => {
  for (const name of [
    "TMP_IM80_ZERO_START_SET_v001.zip",
    "TMP_IM80_v013_IMAGE_RUNTIME_CANDIDATE_v005.zip",
    "000_IC.zip",
    "011_G_v000.zip",
    "012_CA_v000.zip",
  ]) {
    const file = await stat(new URL(`../public/downloads/${name}`, import.meta.url));
    assert.ok(file.size > 0);
  }
});

test("shares only the public canonical page with the official X intent", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("share-test", String(Date.now()));
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(new Request("http://localhost/?utm_source=ignored&preview=ignored", { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
  assert.equal(response.status, 200);
  const html = await response.text();
  const href = html.match(/href="(https:\/\/x\.com\/intent\/tweet\?[^"]+)"/)?.[1];
  assert.ok(href);
  const intent = new URL(href.replaceAll("&amp;", "&"));
  assert.equal(intent.origin, "https://x.com");
  assert.equal(intent.pathname, "/intent/tweet");
  assert.equal(intent.searchParams.get("text"), "AI画像生成・画像編集・キャラクター設定の管理｜絵師さん / IM80");
  assert.equal(intent.searchParams.get("url"), "https://ai-image-runtime.harmoniets.chatgpt.site/");
  assert.match(html, /紹介文＋URLをコピー/);
  assert.match(html, /リンクをコピー/);
  assert.match(html, /自動投稿は行いません/);
  assert.match(html, /aria-live="polite"/);
});

test("ships a 1200x630 PNG social card", async () => {
  const { readFile } = await import("node:fs/promises");
  const png = await readFile(new URL("../public/og-image.png", import.meta.url));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.subarray(12, 16).toString("ascii"), "IHDR");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  const deployed = await readFile(new URL("../dist/client/og-image.png", import.meta.url));
  assert.deepEqual(deployed, png);
});
