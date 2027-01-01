import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
const worker=(await import("../dist/server/index.js")).default;
const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
const site="https://ai-agent-operations.harmoniets.chatgpt.site";
test("social PNGs have expected dimensions and exact distributed bytes",()=>{
 for(const n of ["operations","education"]){
  const p="/social/"+n+"-og.png";
  const b=readFileSync(new URL("../public"+p,import.meta.url));
  assert.equal(b.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
  assert.equal(b.readUInt32BE(16),1200);assert.equal(b.readUInt32BE(20),630);
  assert.deepEqual(readFileSync(new URL("../dist/client"+p,import.meta.url)),b);
 }
});
test("OG and X large-card meta use public images and separate learning branch",async()=>{
 for(const [route,n] of [["/","operations"],["/contact","operations"],["/education","education"],["/education/library","education"],["/articles","operations"]]){
  const r=await worker.fetch(new Request("http://localhost"+route,{headers:{accept:"text/html"}}),env,ctx);
  assert.equal(r.status,200,route);const h=await r.text();const image=site+"/social/"+n+"-og.png";
  assert.ok(h.includes('property="og:image" content="'+image+'"'),route+" OG");
  assert.ok(h.includes('name="twitter:card" content="summary_large_image"'),route+" card");
  assert.ok(h.includes('name="twitter:image" content="'+image+'"'),route+" X");
 }
});
