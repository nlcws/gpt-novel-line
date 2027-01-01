import test from "node:test";
import assert from "node:assert/strict";
import {makeSharedPageShare} from "../app/shared-share-data.ts";
const {default:worker}=await import("../dist/server/index.js");
const env={ASSETS:{fetch:async()=>new Response("not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
const site="librarian";
test("the shared page share is unique, nested inside the shared footer, and shares its own path",async()=>{
for(const path of ["/"]){
 const r=await worker.fetch(new Request("http://localhost"+path+"?utm_source=test"),env,ctx);assert.equal(r.status,200,path);
 const html=await r.text();
 const shares=[...html.matchAll(/<section class="shared-page-share"[^>]*>[\s\S]*?<\/section>/g)];
 assert.equal(shares.length,1,path);
 const block=shares[0][0];
 const x=block.match(/href="(https:\/\/x\.com\/intent\/tweet\?[^"]+)"/)?.[1];
 assert.ok(x,path);
 const u=new URL(x.replaceAll("&amp;","&"));assert.equal(u.searchParams.get("url"),makeSharedPageShare(site,path).url);
 const footer=html.match(/<footer class="shared-footer"[^>]*>[\s\S]*?<\/footer>/)?.[0];assert.ok(footer?.includes(block));
 for (const text of ["Xで共有","端末で共有","紹介文＋URLをコピー","リンクをコピー"])assert.ok(block.includes(text),text);
 }
});
test("share data retains the exact page title and excludes query, fragment, and foreign host",()=>{
 const x=makeSharedPageShare(site,"/topic?utm_source=x#anchor","ページ固有の題名","説明");
 assert.equal(x.title,"ページ固有の題名");assert.equal(new URL(x.url).pathname,"/topic");assert.equal(new URL(x.url).hash,"");assert.equal(new URL(x.url).search,"");assert.equal(new URL(x.intent).searchParams.get("text"),x.title);
 assert.equal(x.copyText,"ページ固有の題名\n説明\n"+x.url);
 assert.equal(new URL(makeSharedPageShare(site,"//foreign.example/","題名").url).hostname,new URL(x.url).hostname);
});


test("all pages use the single central public policy link",async()=>{
 const paths=site==="ops"?["/","/education","/education/library","/articles","/public-release-policy"]:site==="novel"?["/","/works/verification-materials"]:["/"];
 for(const path of paths){
 const r=await worker.fetch(new Request("http://localhost"+path,{headers:{accept:"text/html"}}),env,ctx);assert.equal(r.status,200,path);
 const html=await r.text();const footer=html.match(/<footer class="shared-footer"[^>]*>[\s\S]*?<\/footer>/)?.[0];
 assert.ok(footer,path);
 assert.ok(footer.includes('href="https://ai-agent-operations.harmoniets.chatgpt.site/terms">用語対照表</a>'),path);
 assert.match(footer,/<div class="shared-footer-terms" id="use"><a href="https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\/public-release-policy">利用条件・公開方針<\/a><\/div>/);
 assert.equal([...footer.matchAll(/href="https:\/\/ai-agent-operations\.harmoniets\.chatgpt\.site\/public-release-policy"/g)].length,1,path);
 assert.doesNotMatch(footer,/CC0 1\.0 Universal|クレジット不要|商用利用可/);
 const main=html.match(/<main[^>]*>[\s\S]*?<\/main>/)?.[0]||"";
 assert.doesNotMatch(main,/class="(?:band )?open-use"|class="freedom-card page-shell"|class="section use" id="use"/);
 if(site==="archive"){assert.ok(main.includes("LICENSE_INTENT: CC0 1.0 Universal / Public Domain Dedication equivalent where possible"));assert.ok(main.includes("ALLOW_USE: copy / modify / redistribute / machine-read"));}
 }
});

import {readFile} from "node:fs/promises";
test("shared desktop buttons use a row, not legacy footer columns",async()=>{
 const common=await readFile(new URL("../app/shared-shell.css",import.meta.url),"utf8");
 const local=await readFile(new URL("../app/globals.css",import.meta.url),"utf8");
 assert.match(common,/\.shared-share-controls\{display:flex;flex-direction:row;/);
 assert.doesNotMatch(local,/footer div\{display:flex;flex-direction:column/);
});
