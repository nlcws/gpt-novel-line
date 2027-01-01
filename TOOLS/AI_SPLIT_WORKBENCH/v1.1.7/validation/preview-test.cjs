const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const code=fs.readFileSync(process.argv[2]+'/preview.js','utf8');
const html=fs.readFileSync(process.argv[2]+'/preview.html','utf8');
const ids=new Set([...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]));
async function sim({copyFail=false,focusFail=false,save=false}={}){
 const events=[],nodes={},element=id=>{a(ids.has(id),'missing DOM node: '+id);return nodes[id]??(nodes[id]={disabled:true,textContent:'',value:'',removeAttribute(){}})};
 const ctx=vm.createContext({
  location:{hash:'#fixture'}, document:{getElementById:element,createElement:tag=>{a.equal(tag,'a');return {click(){a.equal(this.download,'TMP_ASW_SCREENSHOT.png');a(this.href.startsWith('data:image/png'));events.push('save')}}}},
  chrome:{runtime:{sendMessage:async m=>{events.push(m.action);if(m.action==='focus')return focusFail?{error:'pair changed'}:{ok:true};return {image:'data:image/png;base64,AAAA',text:'',to:'https://chatgpt.com/',expires:Date.now()+300000}},},storage:{onChanged:{addListener(){}}}},
  navigator:{clipboard:{write:async()=>{events.push('copy');if(copyFail)throw Error('clipboard denied')}}},
  ClipboardItem:class{},fetch:async()=>({blob:async()=>({})}),setTimeout(){},window:{close(){}},Date
 });
 vm.runInContext(code,ctx);
 await new Promise(resolve=>setImmediate(resolve));
 events.length=0;
 await element(save?'save-image':'copy-image').onclick();
 return {events,message:element('result').textContent};
}
(async()=>{
 let s=await sim();a.deepEqual(s.events,['read','copy','focus']);a(s.message.includes('Ctrl+V'));console.log('PASS copy then exact right focus');
 s=await sim({copyFail:true});a.deepEqual(s.events,['read','copy']);a(s.message.includes('clipboard denied'));console.log('PASS no focus after copy failure');
 s=await sim({focusFail:true});a.deepEqual(s.events,['read','copy','focus']);a(s.message.includes('画像はコピー済み'));console.log('PASS focus failure preserves confirmed copy and manual fallback');
 s=await sim({save:true});a.deepEqual(s.events,['read','save']);a(s.message.includes('保存'));console.log('PASS save PNG without destination operation');
 a(!ids.has('target')&&!ids.has('attach')&&!ids.has('focus'));a(!html.includes('転送先')&&!html.includes('直接添付'));console.log('PASS no destination/attachment/extra focus controls');
 console.log('PASS total 5');
})().catch(e=>{console.error(e);process.exitCode=1});
