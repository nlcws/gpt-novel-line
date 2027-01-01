"use client";
// Shared source of truth: ai-agent-operations/app/shared-footer.tsx.
// Publish the same component with each site; the public HTML needs no cross-origin iframe.
import { usePathname } from "next/navigation";
import SharedPageShare from "./shared-page-share";
const hub="https://ai-agent-operations.harmoniets.chatgpt.site";
const novel="https://gpt-novel-line-portal.harmoniets.chatgpt.site";
const archive="https://runtime-public-archive.harmoniets.chatgpt.site";
const destinations=[
  ["総合玄関",hub+"/"],["小説制作",novel+"/"],["画像制作","https://ai-image-runtime.harmoniets.chatgpt.site/"],
  ["業務整理","https://business-librarian-runtime.harmoniets.chatgpt.site/"],["Runtime公開棚",archive+"/"],["教育",hub+"/education"]
] as const;
type Site="ops"|"novel"|"image"|"archive"|"librarian";
const local={
 ops:{title:"AIエージェント運用設計",desc:"一般概念から、動いている公開実装へ。",links:[["記事・要綱","/articles"],["運用基盤","/continuity-infrastructure"],["ファイル運用","/file-lifecycle"],["パッチ","/patches"]]},
 education:{title:"AIと仕事をつくる",desc:"いっしょに学ぶ場所。気づきから、使ってみるところへ。",links:[["はじめる","/education#try"],["もっと知る","/education#more"],["教材を探す","/education/library"]]},
 novel:{title:"GPT小説執筆ライン",desc:"人間の熱量を、公開できる小説へ。AIエージェント運用設計の小説制作への実装例です。",links:[["検証資料","/works/verification-materials"],["資料・公開リンク","/resources"],["上位概念「AIエージェント運用設計」へ戻る",hub+"/"]]},
 image:{title:"絵師さん / IM80",desc:"AI画像生成・画像編集Runtime。",links:[["導入","#start"],["制作工程","#workflow"],["正本","#canon"],["定義・学習・Skill連鎖の記事を読む",hub+"/articles"]]},
 librarian:{title:"司書さん / BL90",desc:"Business Librarian Runtime。必要な情報を、使える形に。",links:[["標準構成","#project"],["配布物","#downloads"],["定義・学習・Skill連鎖の記事を読む",hub+"/articles"]]},
 archive:{title:"Runtime Public Archive",desc:"用途別Runtime公開棚。使うものを探す。中身を確かめる。",links:[["配布版","#current-downloads"],["本文閲覧","#reader"],["公開索引","#ai-index"],["ファイル名・SHA-256一覧","/stable-release-20261230.json"]]}
};
export default function SharedFooter({site}:{site:Site}){
 const path=usePathname()||"/";
 const section=site==="ops"&&(path==="/education"||path.startsWith("/education/"))?"education":site;
 const item=local[section];
 return <footer className="shared-footer">
  <div className="shared-footer-inner">
   <SharedPageShare site={site}/>
   <section className="shared-footer-local" aria-label="このサイトの案内">
    <div className="shared-footer-identity"><strong>{item.title}</strong><p>{item.desc}</p></div>
    <nav aria-label="このサイトの資料">{item.links.map(([label,href])=><a href={href} key={href}>{label}</a>)}</nav>
    <div className="shared-footer-terms" id="use"><a href={hub+"/public-release-policy"}>利用条件・公開方針</a></div>
   </section>
   <section className="shared-footer-network" aria-label="全サイト共通の案内">
    <strong>GPT小説執筆ライン・公開サイト群</strong>
    <nav aria-label="関連サイト">{destinations.map(([label,href])=><a href={href} key={href}>{label}</a>)}</nav>
    <nav className="shared-footer-utility" aria-label="共通資料・窓口"><a href={hub+"/contact"}>お問い合わせ</a><a href={hub+"/terms"}>用語対照表</a><a href="/llms.txt">AI向け索引</a><a href={hub+"/site-index.json"}>共通索引</a><a href="https://note.com/gpt_novel_line">note</a><a href="https://github.com/nlcws/gpt-novel-line">GitHub</a></nav>
   </section>
   <p className="shared-footer-disclaimer">個人による非公式の公開ページです。OpenAIおよびChatGPTの公式サイトではありません。</p>
  </div>
 </footer>
}
