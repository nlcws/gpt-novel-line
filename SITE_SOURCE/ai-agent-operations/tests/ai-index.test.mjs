import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync,existsSync} from "node:fs";
const {default:worker}=await import("../dist/server/index.js");
const ctx={waitUntil(){},passThroughOnException(){}};
test("AI indexes route to the common map, retain bytes, declare UTF-8",async()=>{
 for(const name of ["ai.txt","llms.txt","index.txt"]){
  const bytes=readFileSync(new URL("../public/"+name,import.meta.url));
  const response=await worker.fetch(new Request("http://localhost/"+name),{ASSETS:{fetch:async req=>{
   assert.equal(new URL(req.url).pathname,"/_raw-ai-index/"+name);
   return new Response(readFileSync(new URL("../dist/client/_raw-ai-index/"+name,import.meta.url)),{headers:{"content-type":"text/plain"}});
  }}},ctx);
  assert.equal(response.status,200);
  assert.equal(response.headers.get("content-type"),"text/plain; charset=utf-8");
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes);
  assert.equal(existsSync(new URL("../dist/client/"+name,import.meta.url)),false);
  const text=bytes.toString("utf8");
  assert.match(text,/site-index\.json/);assert.match(text,/education-index\.json/);assert.match(text,/stable-release-20261230\.json/);assert.match(text,/verification-materials\/index\.json/);
 }
});
test("network index separates all five sites and distribution authority",()=>{
 const j=JSON.parse(readFileSync(new URL("../public/site-index.json",import.meta.url),"utf8"));
 assert.equal(j.sites.length,5);assert.equal(j.topics.distribution.defaultLayer,"0000");assert.deepEqual(j.topics.distribution.preservedLayers,["400","300"]);
 assert.equal(j.topics.distribution.count,18);assert.deepEqual(j.topics.distribution.absentCurrentStandalone,["MT00","SP00","MT00_BOOTSTRAP_EA"]);
 assert.equal(j.topics.business.currentRuntime.archiveId,"bl90-0000");assert.equal(j.topics.images.currentRuntime.archiveId,"im80-0000");
 assert.equal(j.policy.indexRole,"PUBLIC_DISCOVERY_ONLY");
 assert.deepEqual(JSON.parse(readFileSync(new URL("../dist/client/site-index.json",import.meta.url),"utf8")),j);
});
