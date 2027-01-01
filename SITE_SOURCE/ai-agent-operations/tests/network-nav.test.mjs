import assert from "node:assert/strict";
import test from "node:test";
const workerURL = new URL("../dist/server/index.js",import.meta.url);
const {default:worker}=await import(workerURL.href);
const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
const labels=["総合玄関","小説制作","画像制作","業務整理","Runtime公開棚","教育"];
const urls=["https://ai-agent-operations.harmoniets.chatgpt.site/","https://gpt-novel-line-portal.harmoniets.chatgpt.site/","https://ai-image-runtime.harmoniets.chatgpt.site/","https://business-librarian-runtime.harmoniets.chatgpt.site/","https://runtime-public-archive.harmoniets.chatgpt.site/","https://ai-agent-operations.harmoniets.chatgpt.site/education"];
const currentIndex=0;
test("six shared destinations, separate utilities and active route on server-rendered navigation",async()=>{
 for(const route of ["/","/education","/education/library","/articles"]){
 const r=await worker.fetch(new Request("http://localhost"+route,{headers:{accept:"text/html"}}),env,ctx);
 assert.equal(r.status,200);
 const html=await r.text(), bar=html.match(/<nav class="network-bar"[^>]*>[\s\S]*?<\/nav>/)?.[0];
 assert.ok(bar,route);
 const lanes=[...bar.matchAll(/<a class="network-lane[^"]*"[^>]*>[\s\S]*?<\/a>/g)].map(m=>m[0]);
 assert.equal(lanes.length,6);
 const active=route.startsWith("/education")?5:currentIndex;
 lanes.forEach((lane,i)=>{
   assert.ok(lane.includes("<span>"+labels[i]+"</span>"),labels[i]);
   const href=(i===currentIndex?"/":currentIndex===0&&i===5?"/education":urls[i]);
   assert.ok(lane.includes('href="'+href+'"'),href);
   assert.equal(lane.includes("aria-current="),i===active);
 });
 assert.ok(bar.includes('href="/llms.txt"'));
 assert.ok(bar.includes('href="'+(currentIndex===0?"/contact":urls[0]+"contact")+'"'));
 const footers=[...html.matchAll(/<footer class="shared-footer"[^>]*>[\s\S]*?<\/footer>/g)];
 assert.equal(footers.length,1,route+" shared footer");
 const footer=footers[0][0];
 assert.ok(footer.includes('class="shared-footer-local"'));
 assert.ok(footer.includes('class="shared-footer-network"'));
 for(const href of urls)assert.ok(footer.includes('href="'+href+'"'),href);
 assert.ok(footer.includes('href="https://ai-agent-operations.harmoniets.chatgpt.site/contact"'));
 assert.ok(!html.includes('class="archiveFooter"')&&!html.includes('class="portal-footer"'));
 assert.ok(!html.includes('class="portal-network"')&&!html.includes('class="network-gateway"'));
 }
});
test("every operations HTML route has exactly one persistent root header with cross-page anchors",async()=>{
 for(const route of ["/","/education","/education/library","/articles","/articles/bottom-up","/articles/runtime-factory","/articles/skill-chain/pw90","/contact","/file-lifecycle","/continuity-infrastructure","/protection-and-custody","/patches","/patches/ds90-public-writing-core"]){
 const r=await worker.fetch(new Request("http://localhost"+route,{headers:{accept:"text/html"}}),env,ctx);
 assert.equal(r.status,200,route);
 const html=await r.text();
 const markers=[...html.matchAll(/<(header|nav) class="[^"]*shared-local-header[^"]*"[^>]*>/g)];
 assert.equal(markers.length,1,route+" header count");
 const m=markers[0];assert.ok(m.index<html.indexOf("<main"),route+" header is outside main");
 const end=html.indexOf("</"+m[1]+">",m.index);
 // Operations header includes nested nav; education outer nav includes links.
 const start=html.slice(m.index,end);
 if(route.startsWith("/education")) assert.ok(start.includes('href="/education#try"'),route);
 else {assert.ok(start.includes('href="/#destinations"'),route);assert.ok(start.includes('href="/#definition"'),route);}
 }
});

test("old writing patch bridge redirects to canonical patch page",async()=>{const r=await worker.fetch(new Request("http://localhost/public-writing-patch",{redirect:"manual"}),env,ctx);assert.equal(r.status,308);assert.equal(new URL(r.headers.get("location"),"http://localhost").pathname,"/patches/ds90-public-writing-core");});
