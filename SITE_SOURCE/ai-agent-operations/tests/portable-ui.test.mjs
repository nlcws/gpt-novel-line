import test from "node:test";
import assert from "node:assert/strict";
import {build} from "esbuild";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const asset=process.cwd().includes("/archive/")?"portable-archive":"portable-ui";
test("portable public artifact is the exact verified same-source build",()=>{
 const m=JSON.parse(readFileSync("public/"+asset+"-manifest.json","utf8"));const b=readFileSync("public"+m.asset);
 assert.equal(m.schema,"GPT_NL_PORTABLE_UI_V1");assert.equal(b.length,m.bytes);assert.equal(createHash("sha256").update(b).digest("hex"),m.sha256)
});
test("single route resolver maps mirror hosts and leaves primary and external links unchanged",async()=>{
 const b=await build({entryPoints:["portable/portable-config.ts"],bundle:true,platform:"node",format:"esm",write:false});
 const mod=await import("data:text/javascript;base64,"+Buffer.from(b.outputFiles[0].contents).toString("base64"));
 assert.equal(mod.resolvePublicUrl("/foo"),"/foo");
 const site={mode:"mirror",site:"ops",roots:{ops:"/gpt-novel-line/ai-agent-operations",archive:"/gpt-novel-line/runtime-public-archive"},origins:{ops:"https://ai-agent-operations.harmoniets.chatgpt.site",archive:"https://runtime-public-archive.harmoniets.chatgpt.site"}};
 globalThis.document={getElementById:()=>({textContent:JSON.stringify(site)})};
 globalThis.location={href:"https://nlcws.github.io/gpt-novel-line/ai-agent-operations/",origin:"https://nlcws.github.io"};
 try{
 assert.equal(mod.resolvePublicUrl("/education"),"/gpt-novel-line/ai-agent-operations/education");
 assert.equal(mod.resolvePublicUrl("https://runtime-public-archive.harmoniets.chatgpt.site/?layer=400#reader"),"/gpt-novel-line/runtime-public-archive/?layer=400#reader");
 assert.equal(mod.resolvePublicUrl("#reader"),"#reader");
 assert.equal(mod.resolvePublicUrl("https://note.com/x"),"https://note.com/x");
 assert.equal(mod.originalPathname("/gpt-novel-line/ai-agent-operations/education"),"/education");
 assert.equal(mod.portableShareUrl("https://ai-agent-operations.harmoniets.chatgpt.site/education"),"https://nlcws.github.io/gpt-novel-line/ai-agent-operations/education");
 }finally{delete globalThis.document;delete globalThis.location}
});

test("portable share never duplicates the mirror prefix after click",async()=>{
 const b=await build({entryPoints:["portable/shared-share-data.ts"],bundle:true,platform:"node",format:"esm",write:false});
 const mod=await import("data:text/javascript;base64,"+Buffer.from(b.outputFiles[0].contents).toString("base64"));
 const site={mode:"mirror",site:"ops",roots:{ops:"/gpt-novel-line/ai-agent-operations"},origins:{ops:"https://ai-agent-operations.harmoniets.chatgpt.site"}};
 globalThis.document={getElementById:()=>({textContent:JSON.stringify(site)})};globalThis.location={href:"https://nlcws.github.io/gpt-novel-line/ai-agent-operations/education",origin:"https://nlcws.github.io"};
 try{
 const x=mod.makeSharedPageShare("ops","/gpt-novel-line/ai-agent-operations/education","教育","説明");
 assert.equal(x.url,"https://nlcws.github.io/gpt-novel-line/ai-agent-operations/education");assert.ok(x.copyText.endsWith(x.url));assert.equal(new URL(x.intent).searchParams.get("url"),x.url);
 }finally{delete globalThis.document;delete globalThis.location}
});
