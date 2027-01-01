"use client";
import { useEffect, useState } from "react";
import CopyPrompt from "../copy-prompt";
type Article={id:string;title:string;url:string;href:string;body_chars:number;published_jst:string;modules:string[];bytes:number;sha256:string};
export default function ArticleSearch({articles,modules}:{articles:Article[];modules:{id:string;title:string}[]}){
 const [q,setQ]=useState("");const [topic,setTopic]=useState("");
 useEffect(()=>{const selected=new URLSearchParams(window.location.search).get("topic");if(selected&&modules.some(m=>m.id===selected))setTopic(selected);},[modules]);
 const normalized=q.normalize("NFKC").toLowerCase().trim();
 const matches=articles.filter(a=>(!topic||a.modules.includes(topic))&&(!normalized||[a.id,a.title,a.modules.map(id=>modules.find(m=>m.id===id)?.title).join(" ")].join(" ").normalize("NFKC").toLowerCase().includes(normalized)));
 return <div className="edu-search-block">
  <div className="edu-search-controls"><label>記事名・キーワード<input type="search" placeholder="例：引継ぎ、画像、ELIZA" value={q} onChange={e=>setQ(e.target.value)} /></label><label>テーマ<select value={topic} onChange={e=>setTopic(e.target.value)}><option value="">全テーマ</option>{modules.map(m=><option key={m.id} value={m.id}>{m.id} {m.title}</option>)}</select></label></div>
  <p className="edu-search-count" role="status">{matches.length} / {articles.length} 記事</p>
  {matches.length===0?<p>該当する記事はありません。検索語やテーマを変えてください。</p>:<ul className="edu-article-results">{matches.map(a=><li key={a.id}><div><span className="education-label">{a.id}　{a.published_jst.slice(0,10)}　原文 {a.body_chars.toLocaleString()}字</span><h3>{a.title}</h3><p>{a.modules.map(id=>id+" "+modules.find(m=>m.id===id)?.title).join(" / ")}</p></div><div className="education-links"><CopyPrompt {...a}/><a href={a.href} download>AI解説用TXT</a><a href={a.href}>本文</a><a href={a.url}>note原典</a></div></li>)}</ul>}
 </div>
}
