import { publicCanonical } from "../../public-canonical";
import type { Metadata } from "next";
import registry from "../../../public/construction-index.json";
import "./workshop.css";

const factory = registry.runtime;
const zero = registry.zeroStart;
const shelf = registry.skillRegistry;
const kinds = [
  {key:"line",letter:"L",name:"ライン",desc:"目的に近い一連の工程から探す"},
  {key:"stage",letter:"S",name:"工程",desc:"一つのまとまった仕事"},
  {key:"part",letter:"P",name:"部品",desc:"再利用できる処理・職能"},
  {key:"unit",letter:"U",name:"最小単位",desc:"独立した機械的処理"},
  {key:"chain",letter:"C",name:"チェイン",desc:"受け渡しの共通機構"},
] as const;
const status: Record<string,string> = {MECHANICAL_TESTED:"機械試験済",MANUAL_SKILL_TRIAL:"手動試走",REGISTERED:"規約登録・実動未検証"};
const jobs = [
  ["新しくつくる","やりたい仕事から必要な機能を切り分け、既存部品を探し、不足分だけ製造する。","REQUIREMENT / FORGE"],
  ["直して育てる","現行の版・依存・責務を照合し、壊さない変更範囲と戻り先を決める。","CHANGE / MAINTENANCE"],
  ["動くか確かめる","実ファイルと検証根拠を突き合わせる。構造PASSと意味上の成功を混同しない。","VERIFY / AUDIT"],
];
export const metadata: Metadata = {
  alternates: { canonical: publicCanonical("ai-agent-operations", "/articles/runtime-factory") },
  title: "構成工房 KC90｜AI Runtimeをつくる・直す・検証する",
  description: "構成工房Runtime KC90の公開版と使い方。Bottom-up構築原則を基に、既存Skill部品を探してRuntimeを製造・改修・検証する。",
};
export default function RuntimeFactoryPage() {
 return <main className="workshop-page">
  <header className="workshop-hero"><div className="workshop-shell workshop-hero-grid">
   <div><a className="workshop-back" href="/#destinations">AIエージェント運用設計</a><p className="workshop-eyebrow">構成工房 / KC90</p>
   <h1>仕事のために、<br/>仕組みをつくる。</h1><p className="workshop-lead">AI Runtimeの製造・改修・検証・保守を担う構成工房。<br/>必要な仕事から組み立て、できることを増やしすぎない。</p>
   <div className="workshop-actions"><a className="workshop-primary" href={factory.zip}>構成工房 Runtime を入手</a><a className="workshop-secondary" href="#zero-start">ゼロスタート初期棚</a><a className="workshop-secondary" href="#materials">任意のスキル資材庫</a></div>
   <p className="workshop-small">KC90 {factory.version} ／ {factory.status} ／ 公開配布版</p></div>
   <div className="workshop-diagram" aria-label="要求から必要な処理だけを組む構成工房の考え方">
    <div className="workshop-sheet"><small>01 REQUIREMENT</small><strong>何をしたいのか</strong><p>目的・入力・成果・禁止</p></div><div className="workshop-connector" aria-hidden="true"/>
    <div className="workshop-sheet mid"><small>02 COMPONENTS</small><strong>使えるものを探す</strong><p>L・S・P・U ／ 足りない部分だけ作る</p></div><div className="workshop-connector" aria-hidden="true"/>
    <div className="workshop-sheet last"><small>03 VALIDATION</small><strong>組んで、確かめる</strong><p>実体・権限・依存・検査・引継ぎ</p></div>
   </div>
  </div></header>
  <section className="workshop-shell workshop-section" id="role"><p className="workshop-eyebrow">WHAT IT DOES</p><h2>構成ちゃんに頼む仕事。</h2><div className="workshop-jobs">{jobs.map(([name,body,tag])=><article key={name}><span>{tag}</span><h3>{name}</h3><p>{body}</p></article>)}</div>
   <p className="workshop-note">構成工房はモデルの判断を固定手順に置き換える道具ではありません。目的や必要性は人間とAIが判断し、明確に決まった処理はコードで実行・検査します。Project固有の正本や権限は外部に保持します。</p>
  </section>
  <section className="workshop-shell workshop-section" id="use"><p className="workshop-eyebrow">START HERE</p><h2>まずは構成工房本体から。</h2>
   <ol className="workshop-steps"><li><strong>ZIPを入手</strong><p>公開選定版のKC90 Runtime本体。新規Projectで継続運用する場合は専用ゼロスタート初期棚も入手します。既存Projectは上書きしません。</p></li><li><strong>使っているAIに渡す</strong><p>ZIPを添付し「構成工房を起動して」と伝える。起動入口・必要資料・利用できる実行環境を確かめます。</p></li><li><strong>新規製造・修正・検証の目的を伝える</strong><p>成果物と確認基準を相談して、必要な作業だけ進める。実装と正式採用・外部操作は別です。</p></li></ol>
   <div className="workshop-download"><div><h3>KC90 {factory.version} 本体</h3><p>{factory.filename} ／ {Math.round(factory.bytes/1024)} KB</p><details><summary>SHA-256・配布台帳</summary><code>{factory.sha256}</code><p><a href={factory.releaseManifest}>安定版配布台帳を確認</a></p></details></div><a className="workshop-primary" href={factory.zip}>ZIPを入手</a></div>
   <div id="zero-start" className="workshop-download"><div><h3>KC90 専用ゼロスタート v001</h3><p>新規Project用のKC・KG・KB・KV・KH初期棚。対象Volumeは0件。旧案件や外部接続情報を含みません。</p><p>本体と、ZIP内の INITIAL_SHELVES 5本を個別に添付します。移管レーン・外部連携は未設定。</p><details><summary>SHA-256・検証範囲</summary><code>{zero.sha256}</code><p>構造接続検査PASS。実Projectへの登録・起動は未検証。</p></details></div><a className="workshop-primary" href={zero.zip}>初期棚ZIPを入手</a></div>
   <p className="workshop-small">AI環境のファイル読取・コード実行・権限により、検証できる範囲は異なります。不足は不足として扱い、起動・採用・実動成功を保証しません。</p>
  </section>
  <section className="workshop-material-bg" id="materials"><div className="workshop-shell workshop-section">
   <p className="workshop-eyebrow">OPTION / SKILL REGISTRY</p><h2>必要な部品だけ、資材庫から。</h2><p>構成工房の利用に必須ではありません。新しいRuntimeやSkillを組むとき、まずライン・工程・部品・最小単位の順に既存物を探せます。共通チェインは受け渡し機構です。</p>
   <div className="workshop-stats">{kinds.map(k=><div key={k.key}><span>{k.letter} {k.name}</span><strong>{shelf.counts[k.key]}</strong></div>)}</div>
   <div className="workshop-actions"><a className="workshop-primary" href={shelf.repository}>GitHub 部品庫を開く</a><a className="workshop-secondary" href={shelf.buildGuide}>構築原則・要綱・組立手順</a></div>
   <p className="workshop-small">{registry.updated}時点 ／ {shelf.total}管理番号。公開索引の表示スナップショットです。現行台帳・版・実体はGitHubで確認してください。</p>
   <div className="workshop-shelves">{kinds.map(k=><details className="workshop-shelf" key={k.key}><summary><span className="workshop-letter">{k.letter}</span><span><strong>{k.name}・{shelf.counts[k.key]}件</strong><small>{k.desc}</small></span></summary><ul>{shelf.items.filter(i=>i.kind===k.key).map(i=><li key={i.id}><a href={i.source}><span className="workshop-slot">{i.id}_{i.version}</span><strong>{i.name}</strong><code>{i.execution_label}</code><span className="workshop-proof">{status[i.verification]??i.verification}{i.state==="RETIRED"?"／廃止":""}</span></a></li>)}</ul></details>)}</div>
   <p className="workshop-note">登録済みは実行できるという意味ではありません。機械試験、手動試走、規約登録を区別し、権限や実地動作を確認してから使います。</p>
  </div></section>
  <section className="workshop-shell workshop-section" id="principles"><p className="workshop-eyebrow">DESIGN RULES</p><h2>どう組むか、どう止めるか。</h2><div className="workshop-jobs">
   <article><h3>Bottom-up構築原則</h3><p>本当に必要な構造だけを作り、履歴を管理面へ残す。</p><a href={registry.reading.bottomUp}>連載を読む</a></article>
   <article><h3>Runtime Overlay 要綱</h3><p>役割・正本・権限・状態・停止・検査・引継ぎの基本。</p><a href={registry.reading.overlay}>要綱を読む</a></article>
   <article><h3>複数Skill連鎖 最小要綱</h3><p>受渡、配車、権限、成果物、検査を分離するDraft。</p><a href={registry.reading.chainRequirements}>要綱を読む</a></article>
   </div><p><a href={registry.reading.historical}>構成工房が必要になった理由（2026年11月の公開記事）</a> ／ <a href="/construction-index.json">AI向け構成工房索引 JSON</a></p>
  </section>
 </main>
}
