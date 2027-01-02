import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const json=(n)=>JSON.parse(readFileSync(new URL(n,import.meta.url),"utf8"));
const idx=json("../public/construction-index.json");
test("KC90 distribution and optional registry snapshot are explicit and consistent",()=>{
 assert.equal(idx.role,"PUBLIC_DISCOVERY_ONLY");assert.equal(idx.runtime.id,"KC90");assert.equal(idx.runtime.version,"v001");assert.equal(idx.runtime.status,"FORMAL_RELEASE");assert.match(idx.runtime.sha256,/^[0-9a-f]{64}$/);
 const zero=idx.zeroStart; assert.equal(zero.shelves.length,5);const zip=readFileSync(new URL("../public/kc90/"+zero.filename,import.meta.url));assert.equal(zip.length,zero.bytes);assert.equal(createHash("sha256").update(zip).digest("hex"),zero.sha256);
 const s=idx.skillRegistry;
 assert.equal(s.total,s.items.length);assert.equal(new Set(s.items.map(i=>i.id)).size,s.total);assert.equal(new Set(s.items.map(i=>i.execution_label)).size,s.total);
 for(const [k,v] of Object.entries(s.counts))assert.equal(v,s.items.filter(i=>i.kind===k).length);
 for(const i of s.items){assert.ok(i.source.includes(s.snapshotCommit));assert.ok(["REGISTERED","MECHANICAL_TESTED","MANUAL_SKILL_TRIAL"].includes(i.verification));}
 assert.deepEqual(json("../dist/client/construction-index.json"),idx);
 assert.equal(json("../public/site-index.json").topics.construction.index,"https://ai-agent-operations.harmoniets.chatgpt.site/construction-index.json");
 for(const name of ["ai.txt","llms.txt","index.txt"])assert.match(readFileSync(new URL("../public/"+name,import.meta.url),"utf8"),/construction-index\.json/);
});
test("workshop is reached from home and exposes optional shelf in five native details",async()=>{
 const {default:worker}=await import("../dist/server/index.js");const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};const ctx={waitUntil(){},passThroughOnException(){}};
 const get=async route=>{const r=await worker.fetch(new Request("http://localhost"+route,{headers:{accept:"text/html"}}),env,ctx);assert.equal(r.status,200);return r.text()};
 const home=await get("/");assert.ok(home.includes('href="/articles/runtime-factory"'));assert.ok(home.includes("構成工房 / KC90"));
 const h=await get("/articles/runtime-factory");assert.ok(h.includes("仕事のために、"));assert.ok(h.includes(idx.runtime.filename));assert.ok(h.includes(idx.runtime.sha256));assert.ok(h.includes(idx.zeroStart.zip));assert.ok(h.includes(idx.zeroStart.sha256));
 assert.equal([...h.matchAll(/<details class="workshop-shelf"/g)].length,5);
 for(const i of idx.skillRegistry.items)assert.ok(h.includes(i.source),i.id);
 assert.ok(h.includes("規約登録・実動未検証"));assert.ok(h.includes("任意"));assert.ok(h.includes('href="/construction-index.json"'));
});
