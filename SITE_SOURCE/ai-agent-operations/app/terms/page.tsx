import { publicCanonical } from "../public-canonical";
import type {Metadata} from "next";
import {operationsSocial} from "../social-metadata";
const base="https://ai-agent-operations.harmoniets.chatgpt.site";
const canonical = publicCanonical("ai-agent-operations", "/terms");
export const metadata:Metadata={
 title:"AI運用の用語対照表｜AIエージェント運用設計",
 description:"一般的なAIエージェント運用用語と、GPT小説執筆ラインの制作現場で使う呼び方・担当Runtimeを対応づける用語対照表。",
 alternates:{canonical},
 openGraph:{title:"AI運用の用語対照表",description:"一般語から実装語へ。AI運用用語とGPT小説執筆ラインの呼び方の対応。",url:canonical,type:"article",images:[operationsSocial]},
 twitter:{card:"summary_large_image",images:[{url:operationsSocial.url,alt:operationsSocial.alt}]}
};
const termRows = [
  ["AI agent / role", "担当Runtime"],
  ["role separation", "設計・執筆・修正などの分業"],
  ["orchestration / routing", "dispatch / 担当Runtime間の受け渡し"],
  ["source of truth", "正本"],
  ["context / knowledge store", "棚"],
  ["mounted context / working set", "マウント"],
  ["authority boundary", "担当境界 / 越境禁止"],
  ["handoff", "受け渡し"],
  ["validation / quality gate", "STOP / PASS / 検査"],
  ["audit trail", "監査 / LOG"],
  ["state management", "CURRENT / 状態管理"],
  ["lifecycle management", "更新・退役・再開"],
  ["migration / state transfer", "移管"],
  ["bootstrap", "初回起動 / 初期配置"],
  ["artifact package", "話パック"],
  ["project control state", "000_C などの制御棚"],
  ["human-in-the-loop", "人間による採用・承認・公開判断"],
];

const runtimeRows = [
  ["設計", "DS90 / 設計さん"],
  ["執筆", "PW90 / 執筆さん"],
  ["修正", "TS90 / 修正刃さま"],
  ["自由作業", "NW22 / 野良ちゃん"],
  ["状態移管", "MT00 / ヌル"],
  ["話単位の梱包", "SP00 / ナル"],
  ["初回配置", "MT00_BOOTSTRAP_EA / エーア"],
];
export default function TermsPage(){
 return <main className="detail-page glossary-page">
  <header className="contact-hero"><div className="contact-inner"><a className="contact-back" href="/">総合玄関へ戻る</a><p className="contact-kicker">TERM MAPPING / 共通資料</p><h1>AI運用の用語対照表</h1><p className="contact-lead">一般的なAI運用用語を、制作現場で扱いやすい名前へ置き換えています。</p><p className="contact-muted">この表はGPT小説執筆ラインでの実装語・固有名を対応づけるもので、すべてのAIシステムに共通する定義ではありません。</p></div></header>
  <div className="detail-section glossary-content">
   <aside className="policy-card"><h2>対応表の読み方</h2><p>一般語と内部語は完全な一対一対応ではありません。この公開実装ではこう扱っている、という対応表として読んでください。</p><p>外部説明では一般的なAIエージェント運用用語を使い、GPT小説執筆ライン内の呼び方へ翻訳します。</p></aside>
   <section className="policy-card"><h2>一般語から実装語へ</h2><div className="glossary-table-scroll" tabIndex={0} role="region" aria-label="用語対応表（横スクロールできます）"><table className="glossary-table"><thead><tr><th scope="col">一般的な用語</th><th scope="col">GPT小説執筆ラインでの呼び方 / 実装</th></tr></thead><tbody>{termRows.map(([generic,local])=><tr key={generic}><th scope="row">{generic}</th><td>{local}</td></tr>)}</tbody></table></div></section>
   <section className="policy-card"><h2>役割別Runtime</h2><p>GPT小説執筆ラインでは、役割ごとに担当Runtimeを分けています。ここから先では、制作現場用の固有名も普通に使います。</p><dl className="glossary-roles">{runtimeRows.map(([role,runtime])=><div key={role}><dt>{role}</dt><dd>{runtime}</dd></div>)}</dl></section>
   <p><a href="/education">教育・学習コース</a> / <a href="https://gpt-novel-line-portal.harmoniets.chatgpt.site/">GPT小説執筆ライン</a> / <a href="/articles">記事・要綱</a></p>
  </div>
 </main>;
}
