import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";
const releases={
 "ASW_extension_v1.0.2.zip": "8732d24004f6f44f4ea2505821791f882efea42259bccc3819668547094bbfb9",
 "ASW_extension_v1.1.7.zip": "807a2ce72a9ae4770c1f78e4c02d5270981d22beaba8344f72bf3f39186707b3"
};
const {default:worker}=await import("../dist/server/index.js");
const ctx={waitUntil(){},passThroughOnException(){}};
const env={ASSETS:{fetch:async request=>{
 const p=new URL(request.url).pathname;
 if(!p.startsWith("/_asw-assets/")||!Object.hasOwn(releases,p.split("/").pop()))return new Response("Not found",{status:404});
 const bytes=await readFile(new URL("../dist/client"+p,import.meta.url));
 return new Response(request.method==="HEAD"?null:bytes,{status:200});
}}};
test("ASW both versioned downloads preserve exact assets and attachment headers",async()=>{
 for(const [name,sha] of Object.entries(releases)){
  const url="http://localhost/ai-split-workbench/downloads/"+name;
  for(const method of ["GET","HEAD"]){
   const r=await worker.fetch(new Request(url,{method}),env,ctx);
   assert.equal(r.status,200);assert.equal(r.headers.get("content-type"),"application/zip");
   assert.equal(r.headers.get("content-disposition"),'attachment; filename="'+name+'"');
   const b=Buffer.from(await r.arrayBuffer());
   if(method==="GET")assert.equal(createHash("sha256").update(b).digest("hex"),sha);else assert.equal(b.length,0);
  }
 }
});
test("ASW download page links the published store release and manual ZIP",async()=>{
 const r=await worker.fetch(new Request("http://localhost/ai-split-workbench",{headers:{accept:"text/html"}}),env,ctx);
 assert.equal(r.status,200);
 const h=await r.text();
 for(const value of ["ASW_extension_v1.1.7.zip","ASW_extension_v1.0.2.zip",releases["ASW_extension_v1.1.7.zip"],"v1.1.7 一般公開済み","Chromeウェブストアから追加","https://chromewebstore.google.com/detail/ai-split-workbench/gojondaidcbodadogehehoijccapcclm","Grok","Claude","Gemini","CHK","45,545 bytes","データ取得の許可は初期OFF"])assert(h.includes(value),value);
});
test("ASW privacy page retains both versions and both languages",async()=>{
 const r=await worker.fetch(new Request("http://localhost/ai-split-workbench/privacy",{headers:{accept:"text/html"}}),env,ctx);
 assert.equal(r.status,200);const h=await r.text();
 for(const value of ['id="v117-ja"','id="english"','id="v102-ja"','id="v102-en"',"Version 1.1.7","Version 1.0.2","スクリーンショットには","任意ホスト権限","画像の直接添付・アップロードは行いません","3枠の表示名と起動URL"])assert(h.includes(value),value);
});

test("ASW discovery index matches current store and direct distribution",async()=>{
 const data=JSON.parse(await readFile(new URL("../public/site-index.json",import.meta.url),"utf8"));
 const item=Object.values(data).find(v=>v&&v.browserTool)?.browserTool;
 assert.equal(item.version,"1.1.7");assert.equal(item.sha256,releases["ASW_extension_v1.1.7.zip"]);
 assert(item.download.endsWith("/ASW_extension_v1.1.7.zip"));assert.equal(item.store,"https://chromewebstore.google.com/detail/ai-split-workbench/gojondaidcbodadogehehoijccapcclm");
 assert(item.state.includes("CHROME_WEB_STORE_PUBLIC_2027-01-02"));
});
