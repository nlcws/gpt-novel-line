// Authoritative shared implementation: ai-agent-operations/app/shared-share-data.ts.
export type ShareSite="ops"|"novel"|"archive"|"librarian"|"image";
const config={
 ops:{origin:"https://ai-agent-operations.harmoniets.chatgpt.site",title:"AIエージェント運用設計｜チャットAIの使い方・業務フロー・教育"},
 novel:{origin:"https://gpt-novel-line-portal.harmoniets.chatgpt.site",title:"AIで小説を書く・長編制作の運用設計｜GPT小説執筆ライン ポータル"},
 archive:{origin:"https://runtime-public-archive.harmoniets.chatgpt.site",title:"AI Runtimeの配布・仕様・原文資料｜Runtime Public Archive"},
 librarian:{origin:"https://business-librarian-runtime.harmoniets.chatgpt.site",title:"AI業務整理・情報検索・資料確認｜司書さん / BL90"},
 image:{origin:"https://ai-image-runtime.harmoniets.chatgpt.site",title:"AI画像生成・画像編集・キャラクター設定の管理｜絵師さん / IM80"}
} as const;
const clean=(s:string)=>s.replace(/\s+/g," ").trim();
export function makeSharedPageShare(site:ShareSite,pathname:string,rawTitle="",rawDescription=""){
 const base=config[site];
 const url=new URL(base.origin);
 // Set the pathname instead of resolving an arbitrary URL. Preview origin, tracking query and reader state are never shared.
 url.pathname=pathname.split(/[?#]/,1)[0]||"/";
 const fallback=url.pathname==="/"?base.title:site==="ops"&&url.pathname==="/education"?"AIの使い方を基礎から学ぶ｜AIと仕事をつくる・教育教材":site==="ops"&&url.pathname==="/education/library"?"AI運用・統治・構築・検証の教材と記事｜AIと仕事をつくる":"";
 const title=clean(rawTitle)||fallback;
 const description=clean(rawDescription);
 const intro=[title,description&&description!==title?description:""].filter(Boolean).join("\n");
 const intent=new URL("https://x.com/intent/tweet");
 if(title)intent.searchParams.set("text",title);
 intent.searchParams.set("url",url.href);
 return {url:url.href,title,description,intent:intent.href,copyText:[intro,url.href].filter(Boolean).join("\n")};
}
