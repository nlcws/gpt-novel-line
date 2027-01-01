"use client";
import { useState } from "react";
import { resolvePublicUrl } from "../../portable/portable-config";
import SharePanel from "../share-panel";
type Props={href:string; title:string; bytes:number; sha256:string; primary?:boolean};
export default function CopyPrompt({href,title,bytes,sha256,primary=false}:Props){
 const [state,setState]=useState<"idle"|"loading"|"copied"|"manual"|"error">("idle");
 const [manual,setManual]=useState("");
 async function copy(){
  if(state==="loading")return;
  setState("loading");setManual("");
  let text="";
  try{
   const r=await fetch(resolvePublicUrl(href),{cache:"no-store"});
   if(!r.ok||!r.headers.get("content-type")?.includes("text/plain"))throw Error("not text");
   const data=await r.arrayBuffer();
   if(data.byteLength!==bytes)throw Error("length");
   if(globalThis.crypto?.subtle){
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),n=>n.toString(16).padStart(2,"0")).join("");
    if(digest!==sha256)throw Error("integrity");
   }
   text=new TextDecoder("utf-8",{fatal:true}).decode(data);
  }catch{setState("error");return;}
  try{
   if(!navigator.clipboard?.writeText)throw Error("clipboard");
   await navigator.clipboard.writeText(text);
   setState("copied");
  }catch{
   setManual(text);setState("manual");
  }
 }
 return <div className={"edu-copy-wrap"+(primary?" edu-copy-main":"")} data-portable-copy={JSON.stringify({href,title,bytes,sha256,primary})}>
   <button type="button" className="edu-copy-button" aria-label={title+"をコピー"} disabled={state==="loading"} onClick={copy}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><rect x="8" y="7" width="12" height="14" rx="2" stroke="currentColor" strokeWidth="1.8"/><path d="M15 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
    {state==="loading"?"取得中…":state==="copied"?"コピーしました":"AIに渡す（コピー）"}
   </button>
   {state==="copied"&&<p className="edu-copy-feedback" aria-live="polite">いつものAIのチャットへ貼り付けてください。</p>}
   {state==="manual"&&<div className="edu-copy-manual" aria-live="polite"><p>自動コピーが使えませんでした。下の全文を選んでコピーするか、TXTを取得してください。</p><textarea aria-label={title+"の全文"} value={manual} readOnly rows={5} onFocus={e=>e.target.select()}/></div>}
   <SharePanel title={"AIと仕事をつくる｜"+title} href={href} compact/>
   {state==="error"&&<p className="edu-copy-feedback edu-copy-error" aria-live="polite">教材を取得・確認できませんでした。<a href={href}>本文を開く</a>か、時間を置いて再試行してください。</p>}
  </div>;
}
