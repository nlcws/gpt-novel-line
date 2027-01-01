import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {conceptPages} from "../app/ja/concepts/data.ts";
import {setupDownloads,runtimeLayerRoutes,externalPublicLinks} from "../app/links/data.ts";
const {default:worker}=await import("../dist/server/index.js");
const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
const fetchPath=path=>worker.fetch(new Request("http://localhost"+path,{headers:{accept:"text/html"},redirect:"manual"}),env,ctx);
test("all retired page routes redirect, rather than deleting inbound routes",async()=>{
 const map={"/links":"/resources","/history":"/resources","/public-writing-patch":"https://ai-agent-operations.harmoniets.chatgpt.site/patches/ds90-public-writing-core","/runtime-commentary":"/works/verification-materials/texts#category-runtime-commentary","/ja/concepts":"/how-it-works#concepts",...Object.fromEntries(conceptPages.map(x=>["/ja/concepts/"+x.slug,"/how-it-works#concept-"+x.slug]))};
 for(const [route,target] of Object.entries(map)){const r=await fetchPath(route);assert.equal(r.status,308,route);assert.equal(new URL(r.headers.get("location"),"http://localhost").href,new URL(target,"http://localhost").href,route);}
});
test("resource directory retains all distinct distribution, empty-shelf and external links once",async()=>{
 const r=await fetchPath("/resources");assert.equal(r.status,200);const h=await r.text();const m=h.match(/<main[^>]*>[\s\S]*?<\/main>/)[0];const links=[...m.matchAll(/<a[^>]+href="([^"]+)"/g)].map(x=>x[1].replaceAll("&amp;","&"));
 for(const item of [...setupDownloads,...runtimeLayerRoutes,...externalPublicLinks])assert.equal(links.filter(x=>x===item.href).length,1,item.href);
 assert.equal(new Set(links).size,links.length);
 assert.doesNotMatch(m,/GPTs導線レジストリ|chatgpt\.com\/g\/g-|現行層は400番台|初期表示は400番台/);
 assert.ok(m.includes("0000 年末安定版"));
 assert.ok(m.includes("/works/verification-materials/texts#category-runtime-commentary"));
});
test("all eight original concept bodies remain readable in the workflow page",async()=>{
 const r=await fetchPath("/how-it-works");assert.equal(r.status,200);const h=await r.text();
 for(const page of conceptPages){assert.ok(h.includes('id="concept-'+page.slug+'"'),page.slug);for(const section of page.sections){assert.ok(h.includes(section.heading),section.heading);for(const paragraph of section.body)assert.ok(h.includes(paragraph),paragraph);}}
});
test("English guide retains the language-specific entry and labels 0000 current, 400/300 preserved",async()=>{const r=await fetchPath("/en/runtime");assert.equal(r.status,200);const h=await r.text();assert.ok(h.includes('lang="en"'));assert.ok(h.includes("0000 stable release"));assert.ok(h.includes("400 and 300 layers are preserved"));assert.doesNotMatch(h,/400 Current Layer|400_LAYER_CURRENT|Search Tag Bank/);});
test("all commentary source texts remain in the verification category and history TXT is retained but unlisted",async()=>{
 const data=JSON.parse(await readFile(new URL("../app/works/index-data/verification-materials/texts-index.json",import.meta.url),"utf8"));const items=data.items.filter(x=>x.category==="runtime-commentary"&&x.rawPath);
 const r=await fetchPath("/works/verification-materials/texts");assert.equal(r.status,200);const h=await r.text();assert.ok(h.includes('id="category-runtime-commentary"'));for(const x of items)assert.ok(h.includes(x.rawPath),x.rawPath);
 const manifest=JSON.parse(await readFile(new URL("../app/site-data/portal-manifest.json",import.meta.url),"utf8"));assert.equal(manifest.publicLinks.page,"/resources");assert.equal(manifest.publicLinks.runtimeLayers[0].label,"0000 年末安定版");assert.ok(!manifest.publicLinks.gptsRegistry);assert.ok(!manifest.publicHistory);
 const xml=await readFile(new URL("../app/site-data/sitemap.xml",import.meta.url),"utf8");assert.doesNotMatch(xml,/<loc>[^<]*\/(?:links|history(?:\.txt)?|runtime-commentary|public-writing-patch|ja\/concepts(?:\/[^<]*)?)<\/loc>/);
});
