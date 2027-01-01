import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
const worker=(await import("../dist/server/index.js")).default;
const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
async function page(path){const r=await worker.fetch(new Request("http://localhost"+path,{headers:{accept:"text/html"}}),env,ctx);assert.equal(r.status,200,path);return r.text()}
test("common contact accessible from all main routes and education",async()=>{
 for(const path of ["/","/education","/education/library","/articles","/file-lifecycle"]){
  const h=await page(path);assert.ok(h.includes('href="/contact"'),path);
 }
 const h=await page("/contact");assert.match(h,/お問い合わせ/);
 assert.ok(h.includes("mailto:gpt_novel_line@proton.me?subject="));
 assert.ok(h.includes("返信を保証するものではありません"));
 assert.ok(h.includes("認証情報"));
 assert.ok(h.includes("メールを自動送信"));
 const idx=JSON.parse(readFileSync(new URL("../public/site-index.json",import.meta.url)));
 assert.equal(idx.contactPage,"https://ai-agent-operations.harmoniets.chatgpt.site/contact");
});
