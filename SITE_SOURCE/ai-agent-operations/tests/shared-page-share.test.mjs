import test from "node:test";
import assert from "node:assert/strict";
import {makeSharedPageShare} from "../app/shared-share-data.ts";
const {default:worker}=await import("../dist/server/index.js");
const env={ASSETS:{fetch:async()=>new Response("not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
const site="ops";
test("the shared page share is unique, nested inside the shared footer, and shares its own path",async()=>{
for(const path of ["/", "/education", "/education/library", "/articles"]){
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

test("central policy preserves the original site terms and bilingual novel declaration",async()=>{
 const r=await worker.fetch(new Request("http://localhost/public-release-policy",{headers:{accept:"text/html"}}),env,ctx);
 assert.equal(r.status,200);
 const html=await r.text();assert.ok(html.includes('rel="canonical" href="https://nlcws.github.io/gpt-novel-line/ai-agent-operations/public-release-policy/"'));
 const text=html.replace(/<[^>]*>/g," ").replace(/\s+/g," ");
 for(const term of ["利用条件・公開方針","この仕組みは、制作者が自分の小説制作と担当するAIたちを運用するために組まれました。汎用製品化や、あらゆる分野への展開を目的にはしていません。","ただし、公開物は利用・改変・再配布・商用利用が可能です。クレジットも不要です。動作、用途への適合、継続提供は保証しません。","利用・改変・再配布・商用利用可","クレジット不要","OpenAI非公式の独立プロジェクト","採用・公開・権利確認は利用者責任","生成物の採用判断と、正本の整理は利用者が行ってください。","公開物は利用・改変・再配布・商用利用が可能です。クレジットは不要です。動作、用途への適合、継続提供は保証しません。","LICENSE_INTENT: CC0 1.0 Universal / Public Domain Dedication equivalent where possible","ALLOW_USE: copy / modify / redistribute / machine-read","Free Runtime. Free Use. No Attribution Required. Use at Your Own Responsibility.","Unofficial Project Status","非公式プロジェクトについて","出力結果の採用、修正、公開、配布、権利確認、読者対応","個別の法的サポートではありません。","Publish derivative works.","派生物の公開","Machine-Readable Release Tags"])assert.ok(text.includes(term),term);
 assert.ok(html.includes("https://runtime-public-archive.harmoniets.chatgpt.site/read-policy.txt"));
});

test("central terminology page preserves all 17 terms and seven roles",async()=>{
 const r=await worker.fetch(new Request("http://localhost/terms",{headers:{accept:"text/html"}}),env,ctx);assert.equal(r.status,200);const html=await r.text();
 assert.ok(html.includes('rel="canonical" href="https://nlcws.github.io/gpt-novel-line/ai-agent-operations/terms/"'));
 const pairs=[["AI agent / role", "担当Runtime"], ["role separation", "設計・執筆・修正などの分業"], ["orchestration / routing", "dispatch / 担当Runtime間の受け渡し"], ["source of truth", "正本"], ["context / knowledge store", "棚"], ["mounted context / working set", "マウント"], ["authority boundary", "担当境界 / 越境禁止"], ["handoff", "受け渡し"], ["validation / quality gate", "STOP / PASS / 検査"], ["audit trail", "監査 / LOG"], ["state management", "CURRENT / 状態管理"], ["lifecycle management", "更新・退役・再開"], ["migration / state transfer", "移管"], ["bootstrap", "初回起動 / 初期配置"], ["artifact package", "話パック"], ["project control state", "000_C などの制御棚"], ["human-in-the-loop", "人間による採用・承認・公開判断"], ["設計", "DS90 / 設計さん"], ["執筆", "PW90 / 執筆さん"], ["修正", "TS90 / 修正刃さま"], ["自由作業", "NW22 / 野良ちゃん"], ["状態移管", "MT00 / ヌル"], ["話単位の梱包", "SP00 / ナル"], ["初回配置", "MT00_BOOTSTRAP_EA / エーア"]];
 assert.equal([...html.matchAll(/<th scope="row">/g)].length,17);assert.equal([...html.matchAll(/<dt>/g)].length,7);
 for(const [i,[a,b]] of pairs.entries()){const fragment=i<17?'<th scope="row">'+a+'</th><td>'+b+'</td>':'<dt>'+a+'</dt><dd>'+b+'</dd>';assert.ok(html.includes(fragment),a+' / '+b);}
 assert.ok(html.includes("完全な一対一対応ではありません"));
});
