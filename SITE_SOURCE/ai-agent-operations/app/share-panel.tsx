"use client";

import { useEffect, useState } from "react";
import { portableShareUrl, originalPathname } from "../portable/portable-config";

const origin = "https://ai-agent-operations.harmoniets.chatgpt.site";
type Props = { title?: string; href?: string; compact?: boolean };

export default function SharePanel({title, href, compact=false}: Props) {
  const [page, setPage] = useState<{title:string; url:string}|null>(href && title ? {title, url:portableShareUrl(new URL(href,origin).href)} : null);
  const [native, setNative] = useState(false);
  const [notice,setNotice]=useState("");
  const [manual,setManual]=useState("");
  useEffect(()=>{
    if(!href) setPage({title:document.title,url:portableShareUrl(new URL(originalPathname(window.location.pathname),origin).href)});
    setNative(typeof navigator.share === "function");
  },[href]);
  const data=page;
  const intent=data ? "https://x.com/intent/tweet?"+new URLSearchParams({text:data.title,url:data.url}).toString() : undefined;
  async function copy(linkOnly:boolean) {
    if(!data) return;
    const text=linkOnly?data.url:data.title+"\n"+data.url;
    setManual("");
    try {
      if(!navigator.clipboard?.writeText)throw new Error("clipboard");
      await navigator.clipboard.writeText(text);
      setNotice(linkOnly?"リンクをコピーしました。":"紹介文とリンクをコピーしました。");
    } catch {
      setManual(text);setNotice("自動コピーできませんでした。下の文字を選択してコピーしてください。");
    }
  }
  async function share() {
    if(!data||!native)return;
    setNotice("");setManual("");
    try {await navigator.share({title:data.title,text:data.title,url:data.url})}
    catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setNotice("端末共有が使えませんでした。コピーをお使いください。")}
  }
  return <details className={"site-share"+(compact?" site-share-compact":" site-share-page")}>
    <summary>{compact?"この教材を共有":"このページを共有"}</summary>
    <div className="site-share-options">
      <a href={intent} aria-disabled={!intent} target="_blank" rel="noopener noreferrer">Xで紹介する</a>
      <button type="button" onClick={share} disabled={!data||!native}>{native?"端末で共有":"端末共有（非対応）"}</button>
      <button type="button" onClick={()=>copy(false)} disabled={!data}>紹介文をコピー</button>
      <button type="button" onClick={()=>copy(true)} disabled={!data}>リンクをコピー</button>
    </div>
    <p className="site-share-note">投稿はご自身で確認して行ってください。</p>
    {notice&&<p className="site-share-notice" role="status">{notice}</p>}
    {manual&&<textarea className="site-share-manual" aria-label="共有用テキスト" readOnly value={manual} rows={4} onFocus={e=>e.currentTarget.select()}/>}
  </details>
}
