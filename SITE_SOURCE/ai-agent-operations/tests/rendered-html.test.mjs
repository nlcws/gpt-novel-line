import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

test("renders the public concept and named implementation", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  const html = await response.text();
  assert.match(html, /<html lang="ja">/);
  assert.match(html, /チャットAIに、/);
  assert.match(html, /APIで独自のAIシステムを構築することが前提ではありません/);
  assert.match(html, /Chat AI Runtime Overlay/);
  assert.match(html, /Chat AI \+ Overlay \+ 必要なProject State/);
  assert.match(html, /GPT小説執筆ライン/);
  assert.match(html, /絵師さん \/ IM80/);
  assert.match(html, /v013 ZERO START/);
  assert.match(html, /000_IC、011_G、012_CA/);
  assert.match(html, /司書さん \/ BL90/);
  assert.match(html, /司書さん \/ BL90 Portal/);
  assert.match(html, /継続運用基盤/);
  assert.match(html, /保護・保全サービス/);
  assert.match(html, /File Lifecycle/);
  assert.match(html, /Patch Extension|PATCH EXTENSION/);
  assert.match(html, /企業・チームの既存業務情報/);
  assert.match(html, /https:\/\/business-librarian-runtime\.harmoniets\.chatgpt\.site\//);
  assert.doesNotMatch(html, /000_BC|PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003/);
  assert.doesNotMatch(html, /Nal \/ ナル|Vault Runtime \/ 豆金庫/);
  assert.doesNotMatch(html, /汎用設計さん|000_GC/);
  assert.match(html, /https:\/\/ai-image-runtime\.harmoniets\.chatgpt\.site\//);
  assert.match(html, /https:\/\/gpt-novel-line-portal\.harmoniets\.chatgpt\.site\//);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /スマートフォン用ページ内ナビゲーション/);
  assert.doesNotMatch(html, /アカデミー/);
  assert.match(html, /<link rel="canonical" href="https:\/\/nlcws\.github\.io\/gpt-novel-line\/ai-agent-operations\/"/);
});

test("renders the generic infrastructure detail pages", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-details`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const continuity = await worker.fetch(new Request("http://localhost/continuity-infrastructure", { headers: { accept: "text/html" } }), env, ctx);
  const protection = await worker.fetch(new Request("http://localhost/protection-and-custody", { headers: { accept: "text/html" } }), env, ctx);
  const fileLifecycle = await worker.fetch(new Request("http://localhost/file-lifecycle", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(continuity.status, 200);
  assert.equal(protection.status, 200);
  assert.equal(fileLifecycle.status, 200);
  const continuityHtml = await continuity.text();
  assert.match(continuityHtml, /000_C.*000_IC.*000_BC/s);
  assert.match(continuityHtml, /011_G/);
  assert.match(continuityHtml, /012_CA/);
  assert.match(continuityHtml, /019_\*/);
  assert.match(await protection.text(), /Vault Runtime \/ 豆金庫.*Nal \/ ナル/s);
  const fileLifecycleHtml = await fileLifecycle.text();
  assert.match(fileLifecycleHtml, /置く・読む・捨てる/);
  assert.match(fileLifecycleHtml, /Projectにあることと、今回読んだことは違う/);
  assert.match(fileLifecycleHtml, /CL10 \/ Library Cleaner/);
  assert.match(fileLifecycleHtml, /画像72時間|作成から72時間以上/);
  assert.match(fileLifecycleHtml, /TMP_.*30日/s);
  assert.match(fileLifecycleHtml, /created_at.*最新の1個/s);
  const patchShelf = await worker.fetch(new Request("http://localhost/patches", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(patchShelf.status, 200);
  const patchShelfHtml = await patchShelf.text();
  assert.match(patchShelfHtml, /PATCH EXTENSION/);
  assert.match(patchShelfHtml, /用途別の条件を/);
  assert.match(patchShelfHtml, /公開Patch/);
  const patch = await worker.fetch(new Request("http://localhost/patches/ds90-public-writing-core", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(patch.status, 200);
  const patchHtml = await patch.text();
  assert.match(patchHtml, /DS90\.PUBLIC_WRITING\.CORE/);
  assert.match(patchHtml, /マウント存在だけでは起動しない/);
  assert.match(patchHtml, /公開Patchファイル/);
  assert.match(patchHtml, /DS90_PUBLIC_WRITING_PATCH_v004\.zip/);
  assert.match(patchHtml, /README\.md/);
  assert.match(patchHtml, /CONDITIONS\.md/);
  assert.match(patchHtml, /CONDITIONS\.json/);
});

test("publishes the public writing patch zip package", async () => {
  const zip = await stat(new URL("../public/patches/ds90-public-writing-core/DS90_PUBLIC_WRITING_PATCH_v004.zip", import.meta.url));
  assert.ok(zip.size > 0);
});

test("publishes the chat-native mechanism to AI discovery files", async () => {
  const files = await Promise.all(
    ["llms.txt", "ai.txt", "index.txt"].map((name) =>
      readFile(new URL(`../public/${name}`, import.meta.url), "utf8"),
    ),
  );

  for (const body of files) {
    assert.match(body, /チャットAI/);
    assert.match(body, /Chat AI Runtime Overlay/);
    assert.match(body, /Chat AI \+ Overlay \+ 必要なProject State/);
    assert.match(body, /GPT小説執筆ライン/);
    assert.match(body, /司書さん \/ BL90/);
    assert.match(body, /IM80 v013 ZERO START|image_runtime_preserved_portal: IM80 v013 CANDIDATE v005/);
    assert.match(body, /011_G/);
    assert.match(body, /012_CA/);
    assert.match(body, /file-lifecycle|File Lifecycle|ファイルライフサイクル/);
    assert.match(body, /CL10|Library Cleaner|画像72時間/);
    assert.match(body, /パッチ拡張|patch_extension|Patch [Ee]xtension/);
    assert.match(body, /patches\/ds90-public-writing-core|DS90\.PUBLIC_WRITING\.CORE/);
    assert.match(body, /DS90_PUBLIC_WRITING_PATCH_v004\.zip/);
    assert.match(body, /https:\/\/business-librarian-runtime\.harmoniets\.chatgpt\.site\//);
    assert.doesNotMatch(body, /000_BC|PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003/);
  }
});
