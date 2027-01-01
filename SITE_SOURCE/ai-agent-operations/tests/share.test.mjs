import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
const worker=(await import("../dist/server/index.js")).default;
const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
const html=async path=>{const r=await worker.fetch(new Request("http://localhost"+path,{headers:{accept:"text/html"}}),env,ctx);assert.equal(r.status,200);return r.text()};
test("page share mounted on homepage and education pages with explicit controls",async()=>{
 for(const path of ["/","/education","/education/library","/articles"]){
  const h=await html(path);assert.ok(h.includes("このページを共有"),path);
  assert.ok(h.includes("紹介文＋URLをコピー"),path);assert.ok(h.includes("リンクをコピー"),path);
 }
});
test("material share links use public canonical origin and exact TXT href",async()=>{
 const data=JSON.parse(readFileSync(new URL("../app/education/materials.json",import.meta.url),"utf8"));
 for(const [route,items] of [["/education",data.beginner],["/education/library",data.modules]]){
  const h=await html(route);
  for(const x of items){
   const full="https://ai-agent-operations.harmoniets.chatgpt.site"+x.href;
   assert.ok(h.includes("url="+encodeURIComponent(full)),x.href);
  }
 }
});
