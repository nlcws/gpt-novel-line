import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const script=readFileSync(new URL('./gateway.js',import.meta.url),'utf8');
const primary='https://ai-agent-operations.harmoniets.chatgpt.site/education';
const local='https://nlcws.github.io/gpt-novel-line/ai-agent-operations/education/';
async function run(fetchImpl,eventOverrides={}) {
 let handler, target, prevented=false, options;
 const card={href:local,dataset:{primary},setAttribute(){},removeAttribute(){},addEventListener(_,cb){handler=cb}};
 const status={textContent:''};
 const ctx={URL,AbortController,document:{getElementById:()=>status,querySelectorAll:()=>[card]},window:{location:{assign:v=>target=v}},fetch:async(url,opts)=>{options=opts;assert.equal(url.href,primary+'?__nlc_probe=1');return fetchImpl(url,opts)},setTimeout:(cb)=>setTimeout(cb,10),clearTimeout};
 vm.runInNewContext(script,ctx);
 handler({button:0,preventDefault(){prevented=true},...eventOverrides});
 await new Promise(r=>setTimeout(r,30));
 return {target,prevented,options};
}
const response=(status,marker)=>({status,headers:{get:()=>marker}});
let r=await run(()=>response(200,'ready'));
assert.equal(r.target,primary);assert.equal(r.options.method,'HEAD');assert.equal(r.options.credentials,'omit');assert.equal(r.options.redirect,'error');
for(const status of [301,401,403,404,429,500,503]) assert.equal((await run(()=>response(status,'ready'))).target,local);
assert.equal((await run(()=>response(200,null))).target,local);
assert.equal((await run(()=>{throw Error('CORS/network')})).target,local);
assert.equal((await run((u,o)=>new Promise((_,reject)=>o.signal.addEventListener('abort',()=>reject(Error('timeout')))))).target,local);
r=await run(()=>response(200,'ready'),{ctrlKey:true});assert.equal(r.target,undefined);assert.equal(r.prevented,false);
console.log('Gateway routing: healthy, errors, missing marker, CORS/network, timeout, modifier click PASS');
const shareScript=readFileSync(new URL('./gateway-share.js',import.meta.url),'utf8');
function element() {
  return {listeners:{},textContent:"",hidden:true,disabled:true,value:"",open:false,addEventListener(type,fn){this.listeners[type]=fn},focus(){this.focused=true},select(){this.selected=true}};
}
function setupShare(navigator) {
  const panel=element(),native=element(),intro=element(),link=element(),notice=element(),manual=element(),nav=element();
  panel.dataset={title:"GPT Novel Line｜総合玄関",url:"https://nlcws.github.io/gpt-novel-line/"};
  panel.querySelector=s=>({'[data-share="native"]':native,'[data-share="intro"]':intro,'[data-share="link"]':link}[s]);
  const document={getElementById:id=>({'gateway-share':panel,'share-notice':notice,'share-manual':manual}[id]),querySelector:()=>nav,addEventListener(){}};
  vm.runInNewContext(shareScript,{document,navigator});
  return {panel,native,intro,link,notice,manual,nav};
}
let copied=[],shared=[];
let s=setupShare({clipboard:{writeText:async t=>copied.push(t)},share:async x=>shared.push(x)});
assert.equal(s.native.disabled,false);
await s.link.listeners.click();
await s.intro.listeners.click();
await s.native.listeners.click();
assert.deepEqual(copied,["https://nlcws.github.io/gpt-novel-line/","GPT Novel Line｜総合玄関\nhttps://nlcws.github.io/gpt-novel-line/"]);
assert.equal(shared[0].url,"https://nlcws.github.io/gpt-novel-line/");
s=setupShare({});
assert.equal(s.native.disabled,true);
await s.intro.listeners.click();
assert.equal(s.manual.hidden,false);
assert.equal(s.manual.selected,true);
assert.equal(s.manual.value,"GPT Novel Line｜総合玄関\nhttps://nlcws.github.io/gpt-novel-line/");
console.log('Gateway share: canonical URL, copy, intro, native, manual fallback PASS');
