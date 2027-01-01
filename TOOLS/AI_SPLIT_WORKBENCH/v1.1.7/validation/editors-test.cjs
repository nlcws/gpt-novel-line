const fs=require("node:fs"),vm=require("node:vm"),a=require("node:assert/strict");
const src=fs.readFileSync(process.argv[2]+"/background.js","utf8");
const start=src.indexOf("async function insertPayload("),end=src.indexOf("// Exact left/right identity",start);
a(start>=0&&end>start);
const code=src.slice(start,end);
const fixtures=[
 ["https://grok.com/","[data-testid=\"chat-input\"] [contenteditable=\"true\"][role=\"textbox\"][data-query-bar-editor]"],
 ["https://claude.ai/new","[data-testid=\"chat-input\"][contenteditable=\"true\"][role=\"textbox\"][data-composer-editor=\"marlin\"]"],
 ["https://gemini.google.com/app","[contenteditable=\"true\"][role=\"textbox\"][data-lexical-editor=\"true\"][data-test-id=\"prompt-input\"]"]
];
let count=0;
async function sim(url,selector,{before="",n=1,visible=true,mode="ok",expected=url}={}){
 let calls=[],copied=[],focused=null,selected=null,pending=null;
 const fields=Array.from({length:n},()=>({tagName:"DIV",innerText:before,textContent:before,getClientRects:()=>visible?[{}]:[],focus(){focused=this},closest(){return null}}));
 const ctx=vm.createContext({
 location:{href:url,origin:new URL(url).origin},setTimeout:fn=>{if(pending){pending();pending=null;}fn();},getComputedStyle:()=>({visibility:"visible"}),
 document:{
   querySelectorAll(s){calls.push(["selector",s]);return s===selector?fields:[]},
   createRange(){return {selectNodeContents(el){selected=el},collapse(){}}},
   execCommand(name,ui,value){calls.push(["exec",name,value]);a.equal(name,"insertText");a.equal(selected,focused);if(mode==="noop")return false;if(mode==="uncertain")return true;if(mode==="delay"){pending=()=>{selected.innerText=selected.textContent=(selected.innerText.trim()?selected.innerText:"")+value};return true;}if(mode==="partial")value=value.slice(0,3);selected.innerText=selected.textContent=(selected.innerText.trim()?selected.innerText:"")+value;return true}
 },
 window:{getSelection(){return {removeAllRanges(){},addRange(){}}}},
 navigator:{clipboard:{writeText:async s=>copied.push(s)}}
 });
 vm.runInContext(code,ctx);
 const text="https://example.com/article\n選択テキスト";
 const result=await vm.runInContext("insertPayload("+JSON.stringify(text)+","+JSON.stringify(expected)+")",ctx);
 return {state:result.state,fields,calls,copied,text};
}
(async()=>{
 for(const [url,sel] of fixtures){
  let r=await sim(url,sel);
  a.equal(r.state,"inserted");a.equal(r.fields[0].innerText,r.text);a.deepEqual(r.copied,[]);count++;
  r=await sim(url,sel,{before:"既存の下書き"});a.equal(r.state,"inserted");a.equal(r.fields[0].innerText,"既存の下書き\n"+r.text);count++;
  r=await sim(url,sel,{before:"\n"});a.equal(r.state,"inserted");a.equal(r.fields[0].innerText,r.text);count++;
  for(const opt of [{n:0},{n:2},{visible:false}]){
   r=await sim(url,sel,opt);a.equal(r.state,"copied");a.deepEqual(r.copied,[r.text]);a(!r.calls.some(i=>i[0]==="exec"));a.equal(r.calls.length,1);count++;
  }
  r=await sim(url,sel,{before:"下書き",mode:"partial"});a.equal(r.state,"partial");a.deepEqual(r.copied,[]);count++;
  r=await sim(url,sel,{mode:"noop"});a.equal(r.state,"copied");a.deepEqual(r.copied,[r.text]);count++;
  r=await sim(url,sel,{expected:url+"#changed"});a.equal(r.state,"changed");a.deepEqual(r.calls,[]);a.deepEqual(r.copied,[]);count++;
  if(!url.includes("grok.com")){
   r=await sim(url,sel,{mode:"delay"});a.equal(r.state,"inserted");a.deepEqual(r.copied,[]);a.equal(r.calls.filter(i=>i[0]==="exec").length,1);count++;
   r=await sim(url,sel,{mode:"uncertain"});a.equal(r.state,"uncertain");a.deepEqual(r.copied,[]);a.equal(r.calls.filter(i=>i[0]==="exec").length,1);count++;
  }
  console.log("PASS editor fixture",url);
 }
 console.log("PASS total",count);
})().catch(e=>{console.error(e);process.exitCode=1});
