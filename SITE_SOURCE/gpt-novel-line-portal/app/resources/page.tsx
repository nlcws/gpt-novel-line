import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";
import {setupDownloads,runtimeLayerRoutes,externalPublicLinks} from "../links/data";
const hub="https://ai-agent-operations.harmoniets.chatgpt.site";
const archive="https://runtime-public-archive.harmoniets.chatgpt.site";
export const metadata:Metadata={title:"資料・公開リンク | GPT小説執筆ライン",description:"小説制作の検証資料、Runtime配布正本、初期配置保存層、工程解説、作品外部公開先を一か所から確認。",alternates:{canonical: publicCanonical("gpt-novel-line-portal", "/resources") }};
const groups=[
 {id:"verification",title:"検証と実例を読む",links:[
 ["検証資料棚","/works/verification-materials","話レイヤー・比較・執筆エンジン・運用レポートへの入口。"],
 ["話レイヤー検証","/works/verification-materials/texts#category-layer-reports","話レイヤーの検証資料へ直接。"],
 ["比較検証","/works/verification-materials/texts#category-comparison-verification","比較条件と結果。"],
 ["執筆エンジン検証","/works/verification-materials/texts#category-writing-engine-verification","試行と検証ログ。"],
 ["展開済み話パック","/works/verification-materials/writing-engine-verification","検証用の元ファイル実物。"],
 ["Runtime Commentary","/works/verification-materials/texts#category-runtime-commentary","各担当の補助解説・運用所感。正本・仕様書・作業条件源ではありません。"]]},
 {id:"runtime-and-setup",title:"Runtimeの配布先",links:[
 ...runtimeLayerRoutes.map(x=>[x.title,x.href,x.description]),
 ["現行配布一覧・SHA-256",archive+"/stable-release-20261230.json","0000 年末安定版。400番台と300番台は保存層。候補・HOLDなど内部状態は原本のまま。"],
 ["ヌル / ナル","/works/runtime-infra","MT00 / SP00 の補助ランタイム。移管インフラと話パック切り出しを分けて確認。"]]},
 {id:"start-here",title:"使い方と考え方",links:[
 ["はじめて使う","/start","検証済みの400保存層による小説制作例。0000の新規施工手順ではありません。"],
 ["制作の仕組み","/how-it-works","七つの制作担当と小説制作に必要な考え方。"],
 ["AIと仕事をつくる",hub+"/education","教育・学習コース。定義の背景から学ぶ。"],
 ["運用設計の記事・要綱",hub+"/articles","定義正本、教材、実践記録の本文。"],
 ["公開文章パッチ",hub+"/patches/ds90-public-writing-core","小説本文ではなく、公開記事・案内・制作記録のためのPatch正本。"],
 ["English guide","/en/runtime","English overview of the fiction-production workflow."]]},
 {id:"external-public",title:"外部公開先",links:externalPublicLinks.map(x=>[x.title,x.href,x.description])},
];
const reserve=[
 ["テンション値、未達（旧作）","/works/tension","PARA:DICEの前身作品。保存済み本文31話。"],
 ["契の外（準備棚）","/works/kei","本文は未接続。"],
 ["小説工房（準備棚）","/works/nt90-workshop","本文は未接続。"],
 ["短編集第二期（準備棚）","/works/short-collection-2","2027年の月号別棚。本文は未接続。"],
 ["その他作品・未分類棚","/works/other","準備棚。現行作品と分離。"]
];
function Cards({links}:{links:readonly (readonly string[])[]}){return <div>{links.map(([title,href,body])=><a key={href} className="resource-link" href={href}><h3>{title}</h3><p>{body}</p><span>開く</span></a>)}</div>}
export default function ResourcesPage(){return <main className="portal-main">
 <header className="page-hero page-shell"><p className="section-kicker">資料・公開リンク</p><h1>正本・解説・記録を<br/>混ぜずに読む</h1><p>小説制作に関係する資料と外部の公開先をここにまとめています。用途を選んで、正本・本文へ直接進んでください。</p></header>
 <div className="page-section page-shell resource-groups">
  {groups.map(g=><section id={g.id} key={g.id}><h2>{g.title}</h2><Cards links={g.links}/></section>)}
  <section id="project-setup"><details><summary>保存層の初期配置用空棚（旧版・必要な場合だけ）</summary><p>次のZIPは保存層の空棚。現行0000の初期施工セットではなく、現在のRuntimeと混用しないでください。</p><Cards links={setupDownloads.map(x=>[x.title,x.href,x.description])}/></details></section>
  <section id="archive-history"><details><summary>旧作・準備棚</summary><p>未接続の本文は公開済みと扱わないでください。</p><Cards links={reserve}/></details></section>
 </div></main>}
