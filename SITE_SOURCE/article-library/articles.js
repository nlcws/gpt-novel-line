"use strict";
document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{
 const t=b.dataset.copy;const status=b.parentElement.querySelector("[role=status]");
 try{await navigator.clipboard.writeText(t);status.textContent="コピーしました。";}catch{window.prompt("紹介文をコピー",t);}
}));
const input=document.querySelector("#article-query"), select=document.querySelector("#article-series");
if(input&&select){
 const rows=[...document.querySelectorAll(".series li[data-id]")], sections=[...document.querySelectorAll(".series")],status=document.querySelector("#article-status");let bodies=null,pending=null;
 const normalize=s=>s.normalize("NFKC").toLocaleLowerCase("ja");
 async function filter(){
  const words=normalize(input.value.trim()).split(/\s+/).filter(Boolean);
  if(words.length&&!bodies){
   status.textContent="全文索引を読み込み中…";
   try{pending??=fetch(new URL("search.json",location.href)).then(r=>{if(!r.ok)throw Error();return r.json()});const j=await pending;bodies=new Map(j.map(r=>[r.id,normalize(r.text)]));}catch{pending=null;status.textContent="全文索引を取得できません。タイトルで検索します。";}
  }
  const current=normalize(input.value.trim()).split(/\s+/).filter(Boolean);let count=0;
  for(const li of rows){const s=li.closest(".series");const text=normalize(li.dataset.title)+" "+(bodies?.get(li.dataset.id)||"");li.hidden=!!(select.value&&s.id!==select.value)||!current.every(w=>text.includes(w));if(!li.hidden)count++;}
  for(const s of sections)s.hidden=[...s.querySelectorAll("li")].every(li=>li.hidden);
  status.textContent=count+" 本"+(current.length&&!bodies?"（タイトルのみ）":"");
 }
 input.addEventListener("input",filter);select.addEventListener("change",filter);
}
