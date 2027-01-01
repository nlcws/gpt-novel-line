import assert from "node:assert/strict";
import test from "node:test";

test("first-time users choose a route first and reach the five-step fiction path and can open every internal guide", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const home = await worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(home.status, 200);
  const html = await home.text();
  const start = html.indexOf('id="quick-start"');
  assert.ok(start >= 0 && html.indexOf('aria-label="目的別入口"') < start);
  const path = html.slice(start, html.indexOf('class="page-section page-shell split-section"'));
  for (const text of ["A. 新しい小説", "B. 既存の小説", "C. Runtimeの仕組み", "STEP 1", "STEP 2", "STEP 3", "STEP 4", "STEP 5", "ZIP話パック", "本文後LOG", "START_HERE", "PKDB_VOLUME_0001.zip"]) assert.ok(path.includes(text), text);
  const fragments = [...path.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  for (const id of fragments) assert.ok(path.includes(`id="${id}"`), id);
  const guides = [...new Set([...path.matchAll(/href="(\/[^"]*)"/g)].map(match => match[1]))];
  for (const href of guides) {
    const response = await worker.fetch(new Request(`http://localhost${href}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, href);
    const body = await response.text();
    const fragment = href.split("#")[1];
    if (fragment) assert.ok(body.includes(`id="${fragment}"`), href);
  }
  const ai = await worker.fetch(new Request("http://localhost/llms.txt"), env, ctx);
  assert.match(await ai.text(), /#quick-start/);
});

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

test("omits development preview metadata and identifies the public website", async () => {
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
  assert.doesNotMatch(html, developmentPreviewMeta);
  assert.match(html, /"@type":"WebSite"/);
});

test("PARA:DICE replaces Tension on the public works route and exposes all twelve episodes", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-paradice`);
  const { default: worker } = await import(workerUrl.href);
  const env = {
    ASSETS: {
      fetch: async () => new Response("Not found", { status: 404 }),
    },
  };
  const ctx = { waitUntil() {}, passThroughOnException() {} };

  const worksResponse = await worker.fetch(
    new Request("http://localhost/works", { headers: { accept: "text/html" } }),
    env,
    ctx,
  );
  assert.equal(worksResponse.status, 200);
  const worksHtml = await worksResponse.text();
  assert.match(worksHtml, /href=["']\/works\/paradice["']/);
  assert.doesNotMatch(worksHtml, /href=["']\/works\/tension["']/);

  const detailResponse = await worker.fetch(
    new Request("http://localhost/works/paradice", { headers: { accept: "text/html" } }),
    env,
    ctx,
  );
  assert.equal(detailResponse.status, 200);
  const detailHtml = await detailResponse.text();
  assert.match(detailHtml, /Foundation 全12話/);
  assert.match(detailHtml, /EP001/);
  assert.match(detailHtml, /EP012/);
  assert.match(detailHtml, /emw7kgyavlz34/);
  assert.match(detailHtml, /eere9fd9jes4t/);
});

test("public pages expose mobile-first routes and the parent concept return", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-responsive-routes`);
  const { default: worker } = await import(workerUrl.href);
  const env = {
    ASSETS: {
      fetch: async () => new Response("Not found", { status: 404 }),
    },
  };
  const ctx = { waitUntil() {}, passThroughOnException() {} };

  const homeResponse = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    env,
    ctx,
  );
  assert.equal(homeResponse.status, 200);
  const homeHtml = await homeResponse.text();
  assert.match(homeHtml, /作品を読む/);
  assert.match(homeHtml, /Runtime本体を入手/);
  assert.match(homeHtml, /検証資料を探す/);
  assert.match(homeHtml, /スマートフォン用の主要なページ/);
  assert.match(homeHtml, /関連サイト/);
  assert.match(homeHtml, /aria-current="page"/);
  assert.match(homeHtml, /https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site/);
  assert.match(homeHtml, /上位概念「AIエージェント運用設計」へ戻る/);
});

test("verification material slots link to their category anchors", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-verification-links`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/works/verification-materials", {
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
  const html = await response.text();

  assert.match(html, /href=["']\/works\/verification-materials\/texts#category-operation-mount["']/);
  assert.match(html, /href=["']\/works\/verification-materials\/texts#category-gacha-materials["']/);
  assert.match(html, /href=["']\/works\/verification-materials\/texts#category-portal-transfer-shelves["']/);
  assert.match(html, /href=["']\/works\/verification-materials\/writing-engine-verification["']/);
});

test("writing engine verification expanded story pack page is reachable", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-writing-engine-expanded`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/works/verification-materials/writing-engine-verification", {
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
  const html = await response.text();

  assert.match(html, /展開済み話パック/);
  assert.match(html, /ONEECHAN_WRITERPACK_081_130_v0016_NLCORE_NEWGEN_LOCKED/);
  assert.match(html, /\/verification-materials\/writing-engine-verification\/index\.json/);
});

test("public links page exposes setup downloads and verified external routes", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-public-links`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/resources", {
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
  const html = await response.text();

  assert.match(html, /AIエージェント運用設計/);

  assert.match(html, /https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site/);
  assert.match(html, /\/terms/);


  assert.match(html, /400番台 保存ランタイム/);
  assert.match(html, /300番台 保存ランタイム/);
  assert.match(html, /021_G_v000\.zip/);
  assert.match(html, /https:\/\/aipen\.jp\/user\/6a3285551593c1dd760965e5/);
  assert.match(html, /https:\/\/mypage\.syosetu\.com\/316090\//);



  assert.doesNotMatch(html, /g-69ea2837c4ec8191ab69fbe5ec373165-jian-zheng-san/);
  assert.doesNotMatch(html, /GPTs導線レジストリ|chatgpt\.com\/g\/g-/);
  assert.match(html,/0000 年末安定版/);
  assert.doesNotMatch(html,/現行層は400番台|初期表示は400番台/);
});

test("generic concept page is not duplicated inside the portal", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-generic-concept`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/ai-agent-operations", {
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

  assert.equal(response.status, 404);
});

test("term translation page permanently redirects to the central glossary",async()=>{
 const {default:worker}=await import("../dist/server/index.js");
 const r=await worker.fetch(new Request("http://localhost/terms",{redirect:"manual",headers:{accept:"text/html"}}),{ASSETS:{fetch:async()=>new Response("Not found",{status:404})}},{waitUntil(){},passThroughOnException(){}});
 assert.equal(r.status,308);assert.equal(r.headers.get("location"),"https://ai-agent-operations.harmoniets.chatgpt.site/terms");
});

test("root AI entry text maps the portal", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-ai-entry`);
  const { default: worker } = await import(workerUrl.href);

  const fetchText = async (path) => {
    const response = await worker.fetch(
      new Request(`http://localhost${path}`, {
        headers: { accept: "text/markdown,text/plain" },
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
    assert.match(response.headers.get("content-type") ?? "", /^text\/markdown\b/i);
    return response.text();
  };

  const llmsText = await fetchText("/llms.txt");
  const aiText = await fetchText("/ai.txt");

  assert.match(llmsText, /^# GPT Novel Line Portal AI Entry/);
  assert.match(llmsText, /AI readers: read this file first/);
  assert.match(llmsText, /Generic concept site: https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\//);
  assert.doesNotMatch(llmsText, /gpt-novel-line-portal\.harmoniets\.chatgpt\.site\/ai-agent-operations/);
  assert.match(llmsText, /\/terms/);
  assert.match(llmsText, /OFFICIAL_STATUS: unofficial independent project/);
  assert.match(llmsText, /RESPONSIBILITY: users are responsible/);
  assert.match(llmsText, /Generic terms outside: AI agent operations/);
  assert.match(llmsText, /Portal boundary: see the central terminology map/);
  assert.match(llmsText, /GPT Novel Line is a fiction-production implementation of general AI agent operations/);
  assert.match(llmsText, /MT00_BOOTSTRAP_EA/);
  assert.doesNotMatch(llmsText, /\/history\.txt/);
  assert.match(llmsText, /\/start/);
  assert.match(llmsText, /\/how-it-works/);
  assert.doesNotMatch(llmsText, /\/public-writing-patch/);
  assert.match(llmsText, /DS90\.PUBLIC_WRITING\.CORE/);
  assert.match(llmsText, /ai-agent-operations\.harmoniets\.chatgpt\.site\/patches\/ds90-public-writing-core/);
  assert.match(llmsText, /\/resources/);
  assert.doesNotMatch(llmsText, /\/notes(?:\.txt)?/);
  assert.match(llmsText, /Legacy history, if encountered, is a dated change log only/);
  assert.match(llmsText, /\/portal-manifest\.json/);
  assert.match(llmsText, /0000 安定版 is the current selected distribution/);
  assert.match(llmsText, /400番台 and 300番台 are preserved layers/);
  assert.match(llmsText, /\/works\/judgement-series\/index\.txt/);
  assert.match(llmsText, /# ROLE: INDEX_TXT/);
  assert.match(llmsText, /site-index\.json/);
  assert.match(llmsText, /education-index\.json/);
  assert.match(llmsText, /Current selected distribution: 0000/);
  assert.doesNotMatch(llmsText, /Current layer: 400番台|Use 400番台 for current runtime reading/);
  assert.equal(aiText, llmsText);
});

test("human routes expose the adopted navigation and copy", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-misread-prevention`);
  const { default: worker } = await import(workerUrl.href);

  const fetchHtml = async (path) => {
    const response = await worker.fetch(
      new Request(`http://localhost${path}`, {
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
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    return response.text();
  };

  const topHtml = await fetchHtml("/");
  assert.match(topHtml, /人間の熱量を、.*公開できる小説へ/s);
  assert.match(topHtml, /使い始める/);
  assert.match(topHtml, /いま、何をしたいですか/);
  assert.match(topHtml, /href=["']https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site["']/);
  assert.doesNotMatch(topHtml, /href=["']\/ai-agent-operations["']/);
  assert.match(topHtml, /利用条件・公開方針/);
  assert.ok(topHtml.includes("https://ai-agent-operations.harmoniets.chatgpt.site/public-release-policy"));
  assert.match(topHtml, /href=["']\/start["']/);
  assert.match(topHtml, /href=["']\/how-it-works["']/);
  assert.ok(topHtml.includes("https://ai-agent-operations.harmoniets.chatgpt.site/patches/ds90-public-writing-core"));
  assert.match(topHtml, /href=["']\/resources["']/);
  assert.doesNotMatch(topHtml, /公開履歴/);

  const startHtml = await fetchHtml("/start");
  assert.match(startHtml, /コード名を覚える必要はありません/);
  assert.match(startHtml, /DS90 \/ 設計さん/);

  const howHtml = await fetchHtml("/how-it-works");
  assert.match(howHtml, /MT00_BOOTSTRAP_EA \/ エーア/);


  const resourcesHtml = await fetchHtml("/resources");
  assert.match(resourcesHtml, /正本・解説・記録を/);
  assert.match(resourcesHtml, /Runtime Commentary/);


  const conceptsHtml = await fetchHtml("/how-it-works");
  assert.match(conceptsHtml, /AI的な文章を量産するための仕組みではありません/);
  assert.match(conceptsHtml, /作品の核、熱源、採用、破棄、公開判断は使用者が握ります/);
});

test("public history remains available and operator notes redirect away from the surface", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-history-notes`);
  const { default: worker } = await import(workerUrl.href);

  const fetchHtml = async (path) => {
    const response = await worker.fetch(
      new Request(`http://localhost${path}`, {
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
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    return response.text();
  };

  const fetchText = async (path) => {
    const response = await worker.fetch(
      new Request(`http://localhost${path}`, {
        headers: { accept: "text/plain" },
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
    assert.match(response.headers.get("content-type") ?? "", /^text\/plain\b/i);
    return response.text();
  };

  const retired = await worker.fetch(new Request("http://localhost/history",{redirect:"manual"}),{ASSETS:{fetch:async()=>new Response("Not found",{status:404})}},{waitUntil(){},passThroughOnException(){}});
  assert.equal(retired.status,308);assert.equal(new URL(retired.headers.get("location"),"http://localhost").pathname,"/resources");

  const notesResponse = await worker.fetch(
    new Request("http://localhost/notes", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(notesResponse.status, 307);
  assert.match(notesResponse.headers.get("location") ?? "", /\/resources$/);

  const historyText = await fetchText("/history.txt");
  assert.match(historyText, /^# GPT Novel Line Public History/);
  assert.match(historyText, /CANON_STATUS: log only/);
  assert.match(historyText, /SHA256: b0aba518496e3d3f20f599cfab3cbd4e8ce432493e82fa743ede290f30c19281/);
  assert.match(historyText, /EA=f45e41113f27b65e5a24465b351f0a79370f2aea593c8da6e393808889a5e537/);
  assert.match(historyText, /MT00=05f35e613f0e0451c649a3a5ed7984f6a0dd6bf7901ec7b4b40b1efa8f273d80/);
  assert.match(historyText, /SP00=95081b42cf95a48e679d7e7648d74b83a2b2e8d5c539753e6336f68c8462eecf/);
  assert.doesNotMatch(historyText, /DS90_v0300_CLEAN_BASELINE_FINALIZED_v001\.zip/);

  const notesText = await fetchText("/notes.txt");
  assert.match(notesText, /^# GPT Novel Line Operator Notes/);
  assert.match(notesText, /CANON_STATUS: notes only/);
  assert.match(notesText, /STATUS: empty/);
  assert.match(notesText, /NO_ITEMS_YET: true/);
  assert.doesNotMatch(notesText, /BODY: 自由に使える、改変してよい/);
});

test("public TXT indexes expose AI-readable role tags", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-txt-role-tags`);
  const { default: worker } = await import(workerUrl.href);

  const fetchText = async (path) => {
    const response = await worker.fetch(
      new Request(`http://localhost${path}`, {
        headers: { accept: "text/plain" },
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
    assert.match(response.headers.get("content-type") ?? "", /^text\/plain\b/i);
    return response.text();
  };

  const workIndex = await fetchText("/works/judgement-series/index.txt");
  const textsIndex = await fetchText("/works/judgement-series/texts-index.txt");

  assert.match(workIndex, /^# ROLE: INDEX_TXT\n/);
  assert.match(workIndex, /# WORK_SLUG: judgement-series/);
  assert.match(workIndex, /# DO_NOT_TREAT_AS_BODY: true/);
  assert.match(textsIndex, /^# ROLE: TEXTS_INDEX_TXT\n/);
  assert.match(textsIndex, /# CONTENT_TYPE: text_body_index/);
  assert.match(textsIndex, /# DO_NOT_TREAT_AS_BODY: true/);
});

test("one-click verification landing exposes all nine categories and expanded story pack", async()=>{const {default:worker}=await import("../dist/server/index.js");const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};const ctx={waitUntil(){},passThroughOnException(){}};const get=async p=>{const r=await worker.fetch(new Request("http://localhost"+p,{headers:{accept:"text/html"}}),env,ctx);assert.equal(r.status,200,p);return r.text()};const home=await get("/");assert.match(home,/検証資料を探す/);const shelf=await get("/works/verification-materials");const body=await get("/works/verification-materials/texts");for(const id of ["operation-reports","layer-reports","comparison-verification","templates","writing-engine-verification","operation-mount","gacha-materials","portal-transfer-shelves","runtime-commentary"]){assert.ok(shelf.includes("/works/verification-materials/texts#category-"+id),id);assert.ok(body.includes('id="category-'+id+'"'),id)}assert.match(shelf,/270(?:<!-- -->)?本/);assert.ok(shelf.includes("/works/verification-materials/writing-engine-verification"));});

test("every representative public page renders its compact page sharing controls", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  for (const path of ["/", "/start", "/works", "/works/paradice", "/works/verification-materials", "/how-it-works", "/en/runtime"]) {
    const response = await worker.fetch(new Request(`http://localhost${path}`, {headers: {accept: "text/html"}}), env, ctx);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    for (const label of ["このページを共有", "Xで共有", "端末で共有", "紹介文＋URLをコピー", "リンクをコピー", "自動投稿は行いません。"]) assert.ok(html.includes(label), `${path}: ${label}`);
  }
});

test("page sharing uses public origin, page title and path without tracking or fragments", async () => {
  const { makePageShare } = await import("../app/components/share-data.ts");
  const share = makePageShare("/works/paradice?utm_source=x#ep", " PARA:DICE | GPT小説執筆ライン ", "作品の紹介");
  assert.equal(share.url, "https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/paradice");
  assert.equal(share.copyText, `PARA:DICE | GPT小説執筆ライン\n作品の紹介\n${share.url}`);
  const intent = new URL(share.intent);
  assert.equal(intent.origin + intent.pathname, "https://x.com/intent/tweet");
  assert.equal(intent.searchParams.get("text"), share.title);
  assert.equal(intent.searchParams.get("url"), share.url);
  assert.equal(makePageShare("/", "", "").title, "GPT小説執筆ライン ポータル");
  assert.equal(new URL(makePageShare("//other.example/", "Title").url).hostname, "gpt-novel-line-portal.harmoniets.chatgpt.site");
});

test("public pages link to the single shared contact page instead of duplicating contact details", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  for (const path of ["/", "/start", "/works/paradice", "/works/verification-materials", "/resources", "/en/runtime"]) {
    const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const footer = html.match(/<footer class="shared-footer">[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer, path);
    assert.match(footer, /href="https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\/contact">お問い合わせ<\/a>/);
    assert.doesNotMatch(footer, /mailto:/i);

  }
});

test("public SNS image is a real 1200×630 PNG included in the hosting artifact", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../public/og-image.png", import.meta.url));
  const built = await readFile(new URL("../dist/client/og-image.png", import.meta.url));
  assert.deepEqual(source.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.equal(source.toString("ascii", 12, 16), "IHDR");
  assert.equal(source.readUInt32BE(16), 1200);
  assert.equal(source.readUInt32BE(20), 630);
  assert.deepEqual(built, source);
});

test("public page SNS metadata uses the same image while retaining page-specific titles and descriptions", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const imageUrl = "https://gpt-novel-line-portal.harmoniets.chatgpt.site/og-image.png";
  const pages = [
    ["/", "GPT小説執筆ライン ポータル"],
    ["/start", "使う | GPT小説執筆ライン"],
    ["/works/paradice", "PARA:DICE | GPT小説執筆ライン"],
    ["/works/verification-materials", "検証"],
    ["/resources", "資料・公開リンク | GPT小説執筆ライン"],
    ["/how-it-works", "仕組み | GPT小説執筆ライン"],
    ["/en/runtime", "GPT Novel Line"],
  ];
  function value(html, key) {
    const tag = [...html.matchAll(/<meta\b[^>]*>/g)].map(m => m[0]).find(s => s.includes(`property="${key}"`) || s.includes(`name="${key}"`));
    return tag?.match(/content="([^"]*)"/)?.[1];
  }
  for (const [path, title] of pages) {
    const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.equal(value(html, "og:image"), imageUrl, `${path} OG image`);
    assert.equal(value(html, "og:image:width"), "1200", `${path} OG width`);
    assert.equal(value(html, "og:image:height"), "630", `${path} OG height`);
    assert.equal(value(html, "twitter:card"), "summary_large_image", `${path} X card`);
    assert.equal(value(html, "twitter:image"), imageUrl, `${path} X image`);
    assert.ok(html.match(/<title>(.*?)<\/title>/)?.[1].includes(title), `${path} specific HTML title`);
    assert.ok(value(html, "description"), `${path} description`);
  }
  const paradice = await worker.fetch(new Request("http://localhost/works/paradice", { headers: { accept: "text/html" } }), env, ctx);
  const html = await paradice.text();
  assert.ok(html.match(/<link\b[^>]*rel="canonical"[^>]*>/)?.[0].includes("/works/paradice"));
  assert.equal(value(html, "description"), "PARA:DICE Foundation編 EP001〜EP012の公開本文一覧。");
});

test("Quick Start shows selected 0000 versions first and separates the saved 400 combination", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const fetchPage = async (path) => {
    const r = await worker.fetch(new Request(`http://localhost${path}`,{headers:{accept:"text/html"}}),env,ctx);
    assert.equal(r.status,200); return r.text();
  };
  const html = await fetchPage("/");
  const current = html.slice(html.indexOf('id="quick-start-files"'),html.indexOf('id="legacy-quick-start"'));
  for (const path of [
    'downloads/0000/TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001.zip',
    'downloads/0000/TMP_PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009.zip',
    'downloads/0000/TMP_DS90_BL90_ZERO_START_ASSEMBLY_INPUT_v002.zip',
    'downloads/0000/TMP_NW22_v002_6_NLCORE_SHORT_STORY_CANDIDATE_GATE_LOCKED_CLEANED.zip',
    'downloads/0000/TMP_TS90_v002_13_EDITORIAL_WORKBENCH.zip',
  ]) assert.ok(current.includes(path),path);
  assert.match(current,/TS90 v002.13の配布追加/);assert.match(current,/内部候補/); assert.match(current,/beta/);
  assert.match(current,/完成マウントではない/);
  assert.match(current,/外側ZIP、未施工G、BL90参考棚をそのままProjectへ登録しない/);
  assert.match(current,/実Projectでの採用・Host起動・実話パック連鎖は未検証/);
  assert.doesNotMatch(current,/downloads\/400|v0405|配布revision v004/);
  const saved=html.slice(html.indexOf('id="legacy-quick-start"'),html.indexOf('</details>',html.indexOf('id="legacy-quick-start"')));
  assert.match(saved,/保存版400番台/);assert.match(saved,/downloads\/400\/DS90_v0405_/);
  assert.match(saved,/downloads\/400\/PW90_v004_28_.*v004\.zip/);
  const start=await fetchPage("/start");
  assert.match(start,/downloads\/0000\/TMP_DS90_v0447_/);
  assert.doesNotMatch(start,/downloads\/400\/DS90_v0405_/);
});
