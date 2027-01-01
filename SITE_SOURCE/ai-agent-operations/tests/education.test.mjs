import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const worker = (await import("../dist/server/index.js")).default;
const env={ASSETS:{fetch:async()=>new Response("Not found",{status:404})}};
const ctx={waitUntil(){},passThroughOnException(){}};
async function fetchSite(path, accept="text/html") {
 const r=await worker.fetch(new Request("http://localhost"+path,{headers:{accept}}),env,ctx);
 assert.equal(r.status,200,path);return r;
}
const course=JSON.parse(readFileSync(new URL("../app/education/course.json",import.meta.url),"utf8"));
const sourceArticles=JSON.parse(readFileSync(new URL("../app/articles/content.json",import.meta.url),"utf8"));

test("education route connects existing top and article index, preserves ordered course sources",async()=>{
 const home=await(await fetchSite("/")).text();const articles=await(await fetchSite("/articles")).text();const html=await(await fetchSite("/education")).text();
 assert.match(home,/href="\/education"/);assert.match(home,/教育・学習コース/);
 assert.match(articles,/href="\/education"/);assert.match(html,/AIと仕事をつくる/);
 assert.deepEqual(course.stages.map(x=>x.lessons.length),[7,7,5,8,3]);
 for(const id of ["try","why","course","practice","advanced",...course.stages.map(x=>"stage-"+x.id)])assert.ok(html.includes('id="'+id+'"'),id);
 for(const item of [course.intro,course.position,...course.stages.flatMap(x=>x.lessons)])assert.ok(html.includes(item.url),item.title);
 for(const file of ["FOUNDATIONS_CHATDROP_v003.zip","LOOP_DRILL_v001.zip","FAILURE_LAB_v001.zip"])assert.ok(html.includes(file),file);
 for(const path of ["3d921780ed7e9f0e.txt","18903f3064af855b.txt","e9c35b1389726aff.txt","nbb8b6cc6bacd"])assert.ok(html.includes(path),path);
 for(const a of sourceArticles)assert.ok(html.includes("/articles/"+a.slug),a.slug);
});
test("machine-readable index matches the human course; not a new runtime specification",async()=>{
 const r=await fetchSite("/education-index.json","application/json");
 const idx=await r.json();
 assert.equal(idx.canonical,"https://ai-agent-operations.harmoniets.chatgpt.site/education");
 assert.equal(idx.course.stages.flatMap(x=>x.lessons).length,30);
 assert.equal(idx.materials.length,3);assert.equal(idx.why.length,4);
 assert.deepEqual(idx.course.stages,course.stages);
 assert.equal(idx.articleCatalog.flatMap(x=>x.entries).length,sourceArticles.length);
 assert.match(idx.why.find(x=>x.id==="bottom-up").status,/単体配布は未確認/);
});

test("education materials index, library and exact UTF-8 bytes",async()=>{
 const {createHash}=await import("node:crypto");
 const teaching=JSON.parse(readFileSync(new URL("../app/education/materials.json",import.meta.url),"utf8"));
 const html=await(await fetchSite("/education")).text();
 const library=await(await fetchSite("/education/library")).text();
 const idx=await(await fetchSite("/education-index.json","application/json")).json();
 assert.equal(idx.schema,"AI_OPERATIONS_EDUCATION_INDEX_v2");
 assert.equal(idx.teaching.beginner.length,5);
 assert.equal(idx.teaching.modules.length,11);
 assert.equal(idx.teaching.articles.length,98);
 assert.equal(idx.teaching.packages.length,2);
 for(const item of [...teaching.beginner,...teaching.modules,...teaching.packages])assert.ok(html.includes(item.href),item.filename);
 for(const item of teaching.articles)assert.ok(library.includes(item.href),item.id);
 for(const id of ["governance","management","try"])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,/03以降は解説のみ/);assert.match(library,/98/);
 const assets=[...teaching.beginner,...teaching.modules,...teaching.articles,...teaching.packages,teaching.routeIndex];
 assert.equal(new Set(assets.map(x=>x.href)).size,assets.length);
 for(const a of assets){
  const raw=a.href.replace("/education/materials/","/_education-materials/");
  const source=readFileSync(new URL("../public"+raw,import.meta.url));
  const bytes=readFileSync(new URL("../dist/client"+raw,import.meta.url));
  assert.deepEqual(bytes,source);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),a.sha256);
  const r=await worker.fetch(new Request("http://localhost"+a.href),{ASSETS:{fetch:async req=>{
   assert.equal(new URL(req.url).pathname,raw);return new Response(bytes);
  }}},ctx);
  assert.equal(r.status,200);
  assert.equal(r.headers.get("content-type"),a.href.endsWith(".txt")?"text/plain; charset=utf-8":"application/zip");
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes);
 }
});

test("education entry uses voluntary progressive disclosure without losing links",async()=>{
 const html=await(await fetchSite("/education")).text();
 for(const id of ["governance","management","why","course","practice","advanced"]){
  const tag=html.match(new RegExp('<details[^>]*id="'+id+'"[^>]*>'));
  assert.ok(tag,id);assert.ok(!/\bopen(?:=|\s|>)/.test(tag[0]),id+" must start closed");
 }
 assert.match(html,/井戸から始めるをコピー/);
 assert.match(html,/一般・基礎｜実習編をコピー/);
 assert.match(html,/この案内、使えそうですか/);
 const library=await(await fetchSite("/education/library")).text();
 assert.match(library,/歴史と運用の視点をコピー/);
});

test("02 expression lab is independently accessible from education and library; exact verified ZIP and validation record",async()=>{
 const {createHash}=await import("node:crypto");
 const html=await(await fetchSite("/education")).text();
 const library=await(await fetchSite("/education/library")).text();
 const idx=await(await fetchSite("/education-index.json","application/json")).json();
 const runtime=idx.teaching.expressionRuntime;
 assert.equal(runtime.code,"02");
 assert.equal(runtime.version,"v001");
 assert.equal(runtime.sha256,"f2069706d327afc635ea63fa8ecdb19b37aa362b583859c53ff966d7dac49ffc");
 assert.equal(runtime.bytes,52227);
 assert.equal(runtime.validation.sha256,"071cf803f0f11163638dd8043b1716632a73562ed01334c9d0c4c19e2bbffd22");
 assert.match(runtime.scope,/02の解説・実習TXTを置き換えない/);
 assert.match(runtime.validation.status,/未試験/);
 assert.match(html,/id="expression-lab"/);
 assert.match(html,/表現の実験室 Runtime ZIPを取得/);
 assert.match(html,/START_HERE.txt/);
 for(const item of [runtime,runtime.validation]){
  assert.ok(html.includes(item.href));assert.ok(library.includes(item.href));
  const raw=item.href.replace("/education/materials/","/_education-materials/");
  const source=readFileSync(new URL("../public"+raw,import.meta.url));const bytes=readFileSync(new URL("../dist/client"+raw,import.meta.url));
  assert.deepEqual(bytes,source);assert.equal(bytes.length,item.bytes);assert.equal(createHash("sha256").update(bytes).digest("hex"),item.sha256);
  const response=await worker.fetch(new Request("http://localhost"+item.href),{ASSETS:{fetch:async req=>{
    assert.equal(new URL(req.url).pathname,raw);return new Response(bytes);
  }}},ctx);
  assert.equal(response.status,200);
  assert.equal(response.headers.get("content-type"),item.href.endsWith(".zip")?"application/zip":"text/plain; charset=utf-8");
  if(item.href.endsWith(".zip"))assert.ok(response.headers.get("content-disposition").includes(item.filename));
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes);
  for(const file of ["ai.txt","llms.txt","index.txt"])assert.ok(readFileSync(new URL("../public/"+file,import.meta.url),"utf8").includes(item.href),file);
 }
 const network=JSON.parse(readFileSync(new URL("../public/site-index.json",import.meta.url),"utf8"));
 assert.ok(network.topics.education.expressionRuntime.endsWith(runtime.href));
 assert.ok(network.topics.education.expressionRuntimeValidation.endsWith(runtime.validation.href));
});
