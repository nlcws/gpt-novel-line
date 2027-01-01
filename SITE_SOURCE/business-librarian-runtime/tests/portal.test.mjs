import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const expectedAssets = {
  "BL90_ZERO_START_MOUNT_v004_CANDIDATE.zip":
    "c5a0577867c8e06f9f97aaf3e532beb5b056185a8c9270adebbec17e784ad08f",
  "BL90_REFERENCE_DEMO_COMPLETE_MOUNT_v002_CANDIDATE.zip":
    "8dec90dbef480f0d249156a9c90af08c17558f344785fad725943761df1d7c3f",
  "BL90_v004_BUSINESS_LIBRARIAN_RUNTIME_CANDIDATE.zip":
    "539da6f2a637f26797b06402a79042ef4eca6803ce9cb4c9f8ddeb4b4d08a945",
  "000_BC.zip":
    "69d515e65892fba7b18cb8fe4e195bb27c90a6234d312ba2e433cb99189ab55a",
  "MT00_v001_BC_TRANSFER_RUNTIME_CANDIDATE.zip":
    "51005d372b00a913ab3967e26ac1e0482b1e674fe455821c536b922417436193",
  "PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003.json":
    "4621777013f97a26130f8873d9882dad9b2c8ce558e4ca058ce6614957513688",
  "VAULT_RUNTIME_v002.zip":
    "8ca75055bd321986161a4a8cfbca256d007fcb23d4e63ea936629546de60046b",
};

async function renderHome() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(response.status, 200);
  return response.text();
}

test("renders BL90 as a standard Project with clear boundaries", async () => {
  const html = await renderHome();

  assert.match(html, /<html lang="ja">/);
  assert.match(html, /司書さん[^<]*<span>\/ BL90/);
  assert.match(html, /BL90 v004/);
  assert.match(html, /関連サイト/);
  assert.match(html, /企業・チームに既にある業務情報/);
  assert.match(html, /業務データ0件 \/ テンプレート0件 \/ PKDB 0件/);
  for (const id of ["000_BC", "021_G", "022_B", "024_V", "028_H", "PKDB", "MT00"]) {
    assert.match(html, new RegExp(id));
  }
  assert.match(html, /PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003/);
  assert.match(html, /9<\/strong>\s*<span>PASS/);
  assert.match(html, /第三者による独立認証ではありません/);
  assert.match(html, /NOT IMPLEMENTED \/ NOT INSTALLED/);
  assert.match(html, /INDEPENDENT RELEASE \/ OPTIONAL/);
  assert.match(html, /空の初期Projectではありません/);
  assert.doesNotMatch(html, /汎用設計さん|000_GC/);
  assert.match(
    html,
    /https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\//,
  );
});

test("publishes every download and AI discovery entry", async () => {
  const discoveryFiles = await Promise.all(
    ["index.txt", "llms.txt", "ai.txt"].map((name) =>
      readFile(new URL(`../public/${name}`, import.meta.url), "utf8"),
    ),
  );

  for (const body of discoveryFiles) {
    assert.match(body, /司書さん \/ BL90/);
    assert.match(body, /000_BC/);
    assert.match(body, /PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003/);
    assert.doesNotMatch(body, /汎用設計さん|000_GC/);
  }

  for (const [name, expectedHash] of Object.entries(expectedAssets)) {
    const data = await readFile(new URL(`../public/downloads/${name}`, import.meta.url));
    assert.equal(createHash("sha256").update(data).digest("hex"), expectedHash);
    assert.ok(discoveryFiles.some((body) => body.includes(name)));
  }
});

test("page share offers X intent with canonical public URL and explicit copy actions", async () => {
  const html = await renderHome();
  const match = html.match(/href="(https:\/\/x\.com\/intent\/tweet\?[^"]+)"/);
  assert.ok(match, "X intent link present in server HTML");
  const intent = new URL(match[1].replaceAll("&amp;", "&"));
  assert.equal(intent.searchParams.get("url"), "https://business-librarian-runtime.harmoniets.chatgpt.site/");
  assert.match(intent.searchParams.get("text"), /司書さん \/ BL90/);
  assert.match(html, /端末で共有/);
  assert.match(html, /紹介文＋URLをコピー/);
  assert.match(html, /リンクをコピー/);
  assert.match(html, /自動投稿は行いません/);
  assert.match(html, /role="status" aria-live="polite"/);
});

test("contact links use the shared gateway without duplicate mail address", async () => {
  const html = await renderHome();
  const links = html.match(/href="https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\/contact">お問い合わせ(?: →)?<\/a>/g);
  assert.equal(links?.length, 2, "contact accessible in portal navigation and footer");
  assert.doesNotMatch(html, /href="mailto:/i);
});

test("social image is present at 1200x630 with canonical SSR metadata", async () => {
  const png = await readFile(new URL("../public/ogp.png", import.meta.url));
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  const built = await readFile(new URL("../dist/client/ogp.png", import.meta.url));
  assert.deepEqual(built, png, "OGP asset copied unmodified");
  const html = await renderHome();
  const url = "https://business-librarian-runtime.harmoniets.chatgpt.site/ogp.png";
  for (const meta of ["og:image", "twitter:image"]) {
    const tags = html.match(/<meta\b[^>]*>/g) ?? [];
    assert.ok(tags.some(tag => tag.includes('"' + meta + '"') && tag.includes('content="' + url + '"')), meta);
  }
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
});
