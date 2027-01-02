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
