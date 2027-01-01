import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

async function renderHome() {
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

  return response;
}

test("public shelf and canonical START_HERE send first-time novel users to the Portal", async () => {
  const response = await renderHome();
  const html = await response.text();
  assert.ok(html.indexOf('class="firstUseNotice"') < html.indexOf('class="familyCatalog"'));
  assert.match(html, /href="https:\/\/gpt-novel-line-portal\.harmoniets\.chatgpt\.site\/#quick-start"/);
  const entry = readFileSync(new URL("../public/START_HERE_ONLINE_RUNTIME.txt", import.meta.url), "utf8");
  assert.match(entry, /QUICK_START_URL: https:\/\/gpt-novel-line-portal\.harmoniets\.chatgpt\.site\/#quick-start/);
  assert.match(entry, /READ_SEQUENCE:/);
  assert.match(entry, /ACTIVE_LAYER_DEFAULT: 0000 安定版（2026年末）/);
  assert.match(entry, /RUNTIME_LAYERS: 0000 安定版（2026年末） \/ 400番台 \/ 300番台/);
  const bundle = JSON.parse(readFileSync(new URL("../public/runtime-bundle.json", import.meta.url), "utf8"));
  assert.equal(bundle.startHere, entry.trimEnd());
});

test("omits development preview metadata and identifies the public website", async () => {
  const response = await renderHome();

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  const html = await response.text();
  assert.doesNotMatch(html, developmentPreviewMeta);
  assert.match(html, /"@type":"WebSite"/);
});

test("renders the multi-family runtime catalog", async () => {
  const response = await renderHome();
  const html = await response.text();
  assert.match(html, /Runtime Public Archive/);
  assert.match(html, /絵師さん \/ IM80/);
  assert.match(html, /v013 ZERO START/);
  assert.match(html, /司書さん \/ BL90/);
  assert.match(html, /BL90 v008/);
  assert.match(html, /000_IC/);
  assert.match(html, /011_G/);
  assert.match(html, /012_CA/);
  assert.match(html, /000_BC/);
  assert.match(html, /Vault Runtime \/ 豆金庫/);
  assert.doesNotMatch(html, /汎用設計さん|000_GC/);

  const catalog = readFileSync(new URL("../public/runtime-family-catalog.json", import.meta.url), "utf8");
  assert.match(catalog, /TMP_IM80_v013_IMAGE_RUNTIME\.zip/);
  assert.match(catalog, /011_G_v000/);
  assert.match(catalog, /012_CA_v000/);
  assert.match(catalog, /TMP_BL90_v008_RESOURCE_CLIENT_CANDIDATE\.zip/);
  assert.match(catalog, /TMP_VAULT_RUNTIME_v002_CANDIDATE\.zip/);
  assert.doesNotMatch(catalog, /IM80_v007|IMT00_v003/);
  assert.doesNotMatch(catalog, /汎用設計さん|000_GC/);
});

test("renders DS90 v0447 as the active 0000-layer design runtime download", async () => {
  const response = await renderHome();
  const html = await response.text();

  assert.match(html, /ACTIVE_LAYER_DEFAULT: 0000 安定版（2026年末）/);
  assert.match(html, /TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001\.zip/);
  assert.match(html, /DS90_v0447_RECEIVER_AUTHORITY_CANDIDATE\/README\.md/);
  assert.doesNotMatch(html, /DS90_v020_NLCORE_STABLE_LOCKED\.zip/);
});

test("renders PW90 v004.28 v009 as the active 0000-layer writing runtime download", async () => {
  const response = await renderHome();
  const html = await response.text();

  assert.match(html, /TMP_PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009\.zip/);
  assert.match(html, /PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009\/README\.md/);
  assert.match(html, /PW90_PROSE_DENSITY_GROUNDING_LOCK_v001\.md/);
  assert.doesNotMatch(html, /PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v002\.zip/);
});

test("AI indexes expose PW90 v004.28 v004 and its prose-density grounding lock", () => {
  const runtimeIndex = readFileSync(
    new URL("../public/runtime-index.json", import.meta.url),
    "utf8",
  );
  const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
  const checksum = readFileSync(
    new URL("../public/runtime-checksum.json", import.meta.url),
    "utf8",
  );

  assert.match(runtimeIndex, /PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v004\.zip/);
  assert.match(runtimeIndex, /PW90_PROSE_DENSITY_GROUNDING_LOCK_v001\.md/);
  assert.match(llms, /PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v004\.zip/);
  assert.match(checksum, /PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v004\.zip/);

  for (const text of [runtimeIndex, llms, checksum]) {
    assert.doesNotMatch(text, /PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v002\.zip/);
  }
});

test("AI indexes expose the 400 layer and preserve DS90 v0300 in the 300 layer", () => {
  const runtimeIndex = readFileSync(
    new URL("../public/runtime-index.json", import.meta.url),
    "utf8",
  );
  const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
  const checksum = readFileSync(
    new URL("../public/runtime-checksum.json", import.meta.url),
    "utf8",
  );

  assert.match(runtimeIndex, /"defaultLayer": "0000"/);
  assert.match(runtimeIndex, /DS90_v0405_RUNTIME_FINALIZED_v001\.zip/);
  assert.match(runtimeIndex, /"layer": "400"/);
  assert.match(runtimeIndex, /DS90_v0300_CLEAN_BASELINE_FINALIZED_v002\.zip/);
  assert.match(runtimeIndex, /DS90_v0300_NLCORE_CLEAN_BASELINE_SPECIALIST_PORTAL_LOCKED/);
  assert.match(llms, /DS90_v0405_RUNTIME_FINALIZED_v001\.zip/);
  assert.match(llms, /DS90_v0300_CLEAN_BASELINE_FINALIZED_v002\.zip/);
  assert.match(checksum, /DS90_v0405_RUNTIME_FINALIZED_v001\.zip/);
  assert.match(checksum, /DS90_v0300_CLEAN_BASELINE_FINALIZED_v002\.zip/);
  assert.doesNotMatch(runtimeIndex, /DS90_v020_NLCORE_STABLE_LOCKED\.zip/);
  assert.doesNotMatch(llms, /DS90_v020_NLCORE_STABLE_LOCKED\.zip/);
});

test("AI indexes expose MT00 v002, SP00 v002, and MT00_BOOTSTRAP_EA", () => {
  const runtimeIndex = readFileSync(
    new URL("../public/runtime-index.json", import.meta.url),
    "utf8",
  );
  const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
  const checksum = readFileSync(
    new URL("../public/runtime-checksum.json", import.meta.url),
    "utf8",
  );

  for (const text of [runtimeIndex, llms, checksum]) {
    assert.match(text, /MT00_v002_CLEAN_BASELINE_TRANSFER_FINALIZED_v002\.zip/);
    assert.match(text, /SP00_v002_CLEAN_BASELINE_STORY_PACK_FINALIZED_v001\.zip/);
    assert.match(text, /MT00_BOOTSTRAP_EA_v001_GPT_PROJECT_FIRST_TRANSFER_BASELINE_FINALIZED_v001\.zip/);
    assert.doesNotMatch(text, /MT00_v001_NLCORE_TRANSFER_INFRA_LOCKED\.zip/);
    assert.doesNotMatch(text, /SP00_v001_NLCORE_STORY_PACK_CUTOUT_INFRA_LOCKED\.zip/);
  }
});

test("exact 18 stable source ZIPs match SHA256, active index and all download links", async () => {
  const { createHash } = await import("node:crypto");
  const stable = JSON.parse(readFileSync(new URL("../public/stable-release-20261230.json", import.meta.url), "utf8"));
  const index = JSON.parse(readFileSync(new URL("../public/runtime-index.json", import.meta.url), "utf8"));
  const active = JSON.parse(readFileSync(new URL("../public/active-runtime-set.json", import.meta.url), "utf8"));
  assert.equal(stable.archives.length, 18);
  assert.equal(index.defaultLayer, "0000");
  const current = index.archives.filter(a => a.layer === "0000");
  assert.equal(current.length, 18);
  const activeItems = [...active.activeMainRuntimes, ...active.activeSubRuntimes, ...active.activeCutoutInfra, ...active.projectSetupShelves];
  assert.equal(activeItems.length, 18);
  assert.ok(activeItems.every(a => a.layer === "0000"));
  for (const item of stable.archives) {
    const a = current.find(a => a.id === item.id);
    assert.ok(a);
    const b = readFileSync(new URL("../public" + item.site_path, import.meta.url));
    assert.equal(createHash("sha256").update(b).digest("hex"), item.sha256);
    assert.equal(a.downloadSha256, item.sha256);
    assert.equal(b.length, item.bytes);
    for (const f of a.files.filter(f => f.isText)) assert.ok(readFileSync(new URL("../public" + f.contentPath, import.meta.url)).length >= 0);
  }
  const ts=active.activeMainRuntimes.find(a=>a.id==="ts90-0000");
  assert.ok(ts);assert.match(ts.downloadUrl,/TMP_TS90_v002_13_EDITORIAL_WORKBENCH/);
  assert.equal(ts.readFirst.readme.length,1);
  assert.equal(ts.readFirst.startHere.length,1);
  assert.ok(ts.readFirst.readOrder.some(f=>f.fileName==="manifest.json"));
  assert.ok(Object.values(ts.readFirst).flat().every(f=>!f.displayPath.includes("/legacy/")));
  assert.ok(index.archives.some(a => a.layer === "400" && a.series === "TS90"));
  assert.ok(index.archives.some(a => a.layer === "300" && a.series === "DS90"));
});

test("direct year-end download route and preserved layer anchors", async()=>{const r=await renderHome();const html=await r.text();assert.match(html,/id="current-downloads"/);assert.match(html,/layer=400#reader/);assert.match(html,/layer=300#reader/);assert.equal((html.match(/id="reader"/g)||[]).length,1);assert.match(html,/id="file-reader"/);const m=JSON.parse(readFileSync(new URL("../public/stable-release-20261230.json",import.meta.url),"utf8"));for(const item of m.archives)assert.ok(html.includes(item.site_path),item.filename);});

test("raw UTF-8 text responses declare charset without modifying source bytes", async () => {
  const { default: worker } = await import(new URL("../dist/server/index.js", import.meta.url).href);
  const files = ["3d921780ed7e9f0e.txt", "18903f3064af855b.txt", "e9c35b1389726aff.txt"];
  for (const name of files) {
    const path = "/runtime-archive/content/" + name;
    const original = readFileSync(new URL("../public" + path, import.meta.url));
    const asset = await worker.fetch(new Request("http://localhost" + path), {
      ASSETS: {fetch: async (request) => {
        assert.equal(new URL(request.url).pathname, "/_raw-utf8" + path);
        return new Response(original, {headers: {"content-type": "text/plain"}});
      }},
    }, {waitUntil(){}, passThroughOnException(){}});
    assert.equal(asset.headers.get("content-type"), "text/plain; charset=utf-8");
    assert.deepEqual(Buffer.from(await asset.arrayBuffer()), original);
    assert.doesNotThrow(() => new TextDecoder("utf-8", {fatal:true}).decode(original));
    assert.equal(existsSync(new URL("../dist/client" + path, import.meta.url)), false);
    assert.deepEqual(readFileSync(new URL("../dist/client/_raw-utf8" + path, import.meta.url)), original);
  }
  const headers = readFileSync(new URL("../dist/client/_headers", import.meta.url), "utf8");
  assert.match(headers, /\/assets\/\*[\s\S]*Cache-Control: public, max-age=31536000, immutable/);
});

test("archive AI indexes point to network and use UTF-8 on Worker routes",async()=>{
 const {default:worker}=await import(new URL("../dist/server/index.js",import.meta.url).href);
 for(const name of ["llms.txt","START_HERE_ONLINE_RUNTIME.txt","read-policy.txt","runtime-index.txt","runtime-entrypoints.txt","runtime-family-catalog.txt","online-runtime-manifest.txt"]){
 const path="/"+name, bytes=readFileSync(new URL("../public"+path,import.meta.url));
 const res=await worker.fetch(new Request("http://localhost"+path),{ASSETS:{fetch:async req=>{
  assert.equal(new URL(req.url).pathname,"/_raw-utf8"+path);
  return new Response(readFileSync(new URL("../dist/client/_raw-utf8"+path,import.meta.url)),{headers:{"content-type":"text/plain"}});
 }}},{waitUntil(){},passThroughOnException(){}});
 assert.equal(res.headers.get("content-type"),"text/plain; charset=utf-8");assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes);
 assert.equal(existsSync(new URL("../dist/client"+path,import.meta.url)),false);
 if(name==="llms.txt"||name==="START_HERE_ONLINE_RUNTIME.txt"){assert.match(bytes.toString("utf8"),/site-index\.json/);assert.match(bytes.toString("utf8"),/education-index\.json/);}
 }
});

test("adds page-level sharing with a canonical public URL, not reader/query state", async () => {
  const html = await (await renderHome()).text();
  assert.match(html, /aria-label="このページを共有"/);
  assert.match(html, /Xで共有/);
  assert.match(html, /端末で共有/);
  assert.match(html, /紹介文＋URLをコピー/);
  assert.match(html, /リンクをコピー/);
  const x = html.match(/href="(https:\/\/x\.com\/intent\/tweet\?[^"]+)"/);
  assert.ok(x);
  const url = new URL(x[1].replaceAll("&amp;", "&"));
  assert.equal(url.searchParams.get("url"), "https://runtime-public-archive.harmoniets.chatgpt.site/");
  assert.match(url.searchParams.get("text"), /Runtime Public Archive/);
  assert.match(html, /rel="noopener noreferrer"/);
});

test("header and footer direct contact inquiries to the shared gateway", async () => {
  const html = await (await renderHome()).text();
  const links = html.match(/href="https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\/contact">お問い合わせ<\/a>/g);
  assert.equal(links?.length, 2);
  assert.match(html, /<footer class="shared-footer">/);
  assert.doesNotMatch(html, /href="mailto:/);
});

test("OGP uses the 1200 x 630 archive shelf image and large X card", async () => {
  const html = await (await renderHome()).text();
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map(m=>m[0]);
  const imageUrl = "https://runtime-public-archive.harmoniets.chatgpt.site/ogp.png";
  function expectMeta(attribute, key, value) {
    const tag = metas.find(t=>t.includes(attribute+'="'+key+'"'));
    assert.ok(tag, key);
    assert.ok(tag.includes('content="'+value+'"'), tag);
  }
  expectMeta("property", "og:image", imageUrl);
  expectMeta("property", "og:image:width", "1200");
  expectMeta("property", "og:image:height", "630");
  expectMeta("property", "og:title", "AI Runtimeの配布・仕様・原文資料｜Runtime Public Archive");
  expectMeta("property", "og:url", "https://runtime-public-archive.harmoniets.chatgpt.site/");
  expectMeta("name", "twitter:card", "summary_large_image");
  expectMeta("name", "twitter:image", imageUrl);
  const png = readFileSync(new URL("../public/ogp.png", import.meta.url));
  assert.equal(png.subarray(0,8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16),1200);
  assert.equal(png.readUInt32BE(20),630);
  assert.deepEqual(readFileSync(new URL("../dist/client/ogp.png", import.meta.url)), png);
});
