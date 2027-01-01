"use client";
// Authoritative shared implementation: ai-agent-operations/app/shared-page-share.tsx.
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {makeSharedPageShare,type ShareSite} from "./shared-share-data";

export default function SharedPageShare({site}:{site:ShareSite}){
 const path=usePathname()||"/";
 const fallback=makeSharedPageShare(site,path);
 const [meta,setMeta]=useState<{path:string;title:string;description:string}|null>(null);
 const [native,setNative]=useState(false);
 const [message,setMessage]=useState("");
 const [manual,setManual]=useState("");
 function current(){
   return makeSharedPageShare(site,window.location.pathname,document.title,document.querySelector('meta[name="description"]')?.getAttribute("content")||"");
 }
 useEffect(()=>{
   function refresh(){setMeta({path,title:document.title,description:document.querySelector('meta[name="description"]')?.getAttribute("content")||""});}
   refresh();
   const observer=new MutationObserver(refresh);
   const title=document.querySelector("title");
   if(title)observer.observe(title,{childList:true,characterData:true,subtree:true});
   setNative(typeof navigator.share==="function");
   setMessage("");setManual("");
   return ()=>observer.disconnect();
 },[path,site]);
 const page=meta?.path===path?makeSharedPageShare(site,path,meta.title,meta.description):fallback;
 async function copy(linkOnly:boolean){
   const data=current();
   const value=linkOnly?data.url:data.copyText;
   setManual("");setMessage("");
   try{if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");await navigator.clipboard.writeText(value);setMessage(linkOnly?"リンクをコピーしました。":"紹介文＋URLをコピーしました。");}
   catch{setManual(value);setMessage("自動コピーできませんでした。下の文字を選択してコピーしてください。");}
 }
 async function share(){
   const p=current(),data={title:p.title,text:p.description||p.title,url:p.url};
   setManual("");setMessage("");
   try{
     if(typeof navigator.share!=="function"||(navigator.canShare&&!navigator.canShare(data))){setMessage("端末共有に対応していません。コピーをご利用ください。");return;}
     await navigator.share(data);
   }catch(e){setMessage(e instanceof Error&&e.name==="AbortError"?"共有を中止しました。":"端末共有を開けませんでした。コピーをご利用ください。");}
 }
 return <section className="shared-page-share" aria-label="このページを共有" data-share-url={page.url} data-share-title={page.title}>
   <div className="shared-share-intro"><strong>このページを共有</strong><p>自動投稿は行いません。共有先で内容を確認できます。</p></div>
   <div className="shared-share-controls">
     <a href={page.intent} onClick={e=>{e.currentTarget.href=current().intent}} target="_blank" rel="noopener noreferrer">Xで共有</a>
     <button type="button" onClick={share} disabled={!native}>端末で共有</button>
     <button type="button" onClick={()=>copy(false)}>紹介文＋URLをコピー</button>
     <button type="button" onClick={()=>copy(true)}>リンクをコピー</button>
   </div>
   {!native&&<p className="shared-share-note">端末共有非対応の場合は、Xまたはコピーをお使いください。</p>}
   <p className="shared-share-status" role="status" aria-live="polite">{message}</p>
   {manual&&<textarea className="shared-share-manual" aria-label="手動コピー用テキスト" readOnly rows={4} value={manual} onFocus={e=>e.currentTarget.select()}/>}
   <noscript><p className="shared-share-note">JavaScriptが無効です。Xの投稿画面またはブラウザの公開リンクを利用してください。</p></noscript>
 </section>
}
