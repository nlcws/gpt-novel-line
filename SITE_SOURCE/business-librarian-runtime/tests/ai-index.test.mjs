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
