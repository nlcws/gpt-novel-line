import { articles } from "./articles/data";
import { WorkflowMap, RouteIcon } from "./ops-visual";

const definitionUrl = "https://note.com/gpt_novel_line/n/n6fe99d66270b";
const portalUrl = "https://gpt-novel-line-portal.harmoniets.chatgpt.site/";
const noteUrl = "https://note.com/gpt_novel_line";
const githubUrl = "https://github.com/nlcws";
const archiveUrl = "https://runtime-public-archive.harmoniets.chatgpt.site/";
const imagePortalUrl = "https://ai-image-runtime.harmoniets.chatgpt.site/";
const librarianPortalUrl = "https://business-librarian-runtime.harmoniets.chatgpt.site/";

const principles = [
  { number: "01", term: "Role separation", title: "役割を分ける", body: "設計、生成、修正、検証などを一つの判断へ混ぜず、担当ごとの目的と権限を分けます。" },
  { number: "02", term: "Source of truth", title: "参照元を固定する", body: "確定事項、仮置き、未確認情報を分離し、どの情報を基準に判断するかを明示します。" },
  { number: "03", term: "Handoff", title: "受け渡しを設計する", body: "前工程の全文ではなく、次の担当が必要とする条件、成果物、未解決点を渡します。" },
  { number: "04", term: "Validation", title: "止める場所を持つ", body: "出力できたことと、採用できることを分けます。条件不足や衝突があれば進行を止めます。" },
  { number: "05", term: "Lifecycle", title: "状態を引き継ぐ", body: "長期作業を一つの会話へ閉じず、現在地、履歴、次工程を移せる形で管理します。" },
];

const questions = [
  ["APIや専用アプリが必要？", "必須ではありません。Chat AI Runtime Overlayの定義対象は、既存のチャット型AIを実行主体として使い、外部運用層を重ねてRuntime化する方式です。API型Agent Systemや専用アプリもAI運用設計の実装方法になり得ますが、それら一般までをChat AI Runtime Overlayとして定義しているわけではありません。"],
  ["プロンプトを詳しくすれば十分？", "単発の指示ならPromptで十分です。Chat AI Runtime Overlayでは、Promptに加えて、正本、権限、State、STOP / PASS、Validation、Handoff、Lifecycleなど、仕事を継続するための環境を外部運用層として持たせます。"],
  ["マルチエージェントと同じ？", "同じではありません。Multi-Agentであることは必須条件ではありません。一体のChat AIでも、外部運用層によって用途固有のRuntimeとして機能させることができます。複数Agentを使う場合も、その実行環境側を同じ考え方で設計できます。"],
  ["AIが賢くなれば不要？", "モデル能力と運用条件は別です。能力が高くても、何を正本にするか、どこまで権限を渡すか、何が不足したら止まるか、何を次工程へ渡すかは別途決める必要があります。"],
];

export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "AIエージェント運用設計",
    description: "既存のチャットAIへ役割、参照情報、実行順、停止条件を読み込ませ、会話を実行環境として運用するAIエージェント運用設計と、創作・画像・企業やチームの業務整理への実装例。",
    inLanguage: "ja",
    url: "https://ai-agent-operations.harmoniets.chatgpt.site/",
    about: [
      { "@type": "Thing", name: "AIエージェント運用" },
      { "@type": "Thing", name: "チャットAI運用" },
      { "@type": "Thing", name: "Chat AI Runtime Overlay" },
      { "@type": "Thing", name: "コンテキスト管理" },
      { "@type": "Thing", name: "AIワークフロー" },
    ],
    mentions: [
      { "@type": "CreativeWork", name: "GPT小説執筆ライン", url: portalUrl, description: "設計、執筆、文章修正、コンテキスト管理、状態移管を役割別に分けたAI小説制作の公開実装。" },
      { "@type": "SoftwareApplication", name: "AI画像生成・画像正本化Runtime", alternateName: "絵師さん / IM80", url: imagePortalUrl, description: "画像Runtimeとして、画像設計、生成前承認、候補生成、採用後の画像正本化を分ける公開実装。" },
      { "@type": "SoftwareApplication", name: "司書さん / BL90", url: librarianPortalUrl, description: "企業・チームの既存業務情報を検索・確認し、状態を分け、月報、比較表、引継ぎ、手順、申請資料、棚卸しなどへ整理する業務運用Runtimeの試作実装。" },
    ],
  };

  return (
    <main className="ops-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context": "https://schema.org", "@type": "WebSite", "name": "AIエージェント運用設計", "url": "https://ai-agent-operations.harmoniets.chatgpt.site/", "inLanguage": "ja"}) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />



      <section className="hero ops-welcome" id="top">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-inner ops-hero-layout">
          <div className="ops-hero-copy"><p className="eyebrow ops-welcome-label">AIの仕事を、続けられる形に。</p>
          <h1>チャットAIに、<br/><span>役割と工程</span>を載せて<br/>運用する。</h1>
          <p className="hero-definition">一回の生成から、何度でも続けられる仕事へ。ふだんのチャットAIに、参照する資料、担当、任せる範囲、作業の順序を渡す運用設計を紹介します。</p>
          <p className="ops-hero-method">Chat AI Runtime Overlay</p>
          <div className="ops-hero-actions"><a className="ops-main-button" href="#destinations">目的から入口を選ぶ</a><a className="ops-outline-button" href="/education">はじめての方へ</a></div>
          </div><WorkflowMap/>
        </div>
      </section>

      <section className="gateway-choices" id="destinations" aria-labelledby="gateway-title"><div className="gateway-inner">
        <p className="section-index">総合玄関</p><h2 id="gateway-title">目的から、行き先を選ぶ。</h2><p>学びたいこと、使いたい実装、確かめたい資料。必要なサイトへ直接進めます。</p>
        <div className="gateway-grid ops-gateway-grid">
          <a className="ops-gate education" href="/education"><RouteIcon kind="education"/><div><small>初めての方・学習</small><strong>教育・学習コース</strong><p>基礎から統治・教材・原文記事棚</p></div></a>
          <a className="ops-gate novel" href="https://gpt-novel-line-portal.harmoniets.chatgpt.site/"><RouteIcon kind="novel"/><div><small>物語をつくる</small><strong>小説制作</strong><p>使い方・制作工程・作品</p></div></a>
          <a className="ops-gate image" href="https://ai-image-runtime.harmoniets.chatgpt.site/"><RouteIcon kind="image"/><div><small>画像を扱う</small><strong>画像制作 / IM80</strong><p>画像正本・生成工程・検品</p></div></a>
          <a className="ops-gate librarian" href="https://business-librarian-runtime.harmoniets.chatgpt.site/"><RouteIcon kind="librarian"/><div><small>情報を整える</small><strong>業務整理 / BL90</strong><p>検索・確認・整理</p></div></a>
          <a className="ops-gate archive" href="https://runtime-public-archive.harmoniets.chatgpt.site/#current-downloads"><RouteIcon kind="archive"/><div><small>ファイルを利用する</small><strong>Runtime本体・配布物</strong><p>0000安定版 / 過去版 / SHA-256</p></div></a>
          <a className="ops-gate verify" href="https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials"><RouteIcon kind="verify"/><div><small>実際の記録を確かめる</small><strong>検証資料・実例を読む</strong><p>話レイヤー・比較・執筆エンジン</p></div></a>
        </div>
        <a className="kc-gateway" href="/articles/runtime-factory"><div><small>Runtimeをつくる・直す・検証する</small><strong>構成工房 / KC90</strong></div><span>公開Runtime・任意のスキル資材庫</span></a>
      </div></section>

      <section className="section ops-method-detail" aria-label="Chat AI Runtime Overlayの説明">
        <div className="ops-method-copy"><p className="section-index">運用方式について</p><h2>チャットAIを作り替えるのではなく、<br/>外から仕事の環境を載せる。</h2>
          <p className="hero-definition">APIで独自のAIシステムを構築することが前提ではありません。既存のチャット型AIを実行主体として使い、その外側へ役割、参照情報、正本、権限、工程、STOP / PASS、Validation、State、Handoff、Lifecycleなどの運用層を重ねることで、そのチャット環境を用途固有のRuntimeとして機能させます。</p>
          <p className="hero-definition">この実装方式を、<strong>Chat AI Runtime Overlay</strong> と呼んでいます。</p>
          <p className="foundation-lead">定義対象、構成要件、Prompt / Skill / Workflow / Agentとの境界、GPTs / Gemsとの関係は、固定した要綱にまとめています。</p>
          <p className="article-tools"><a href={definitionUrl}>Chat AI Runtime Overlay 要綱を見る</a><a href="/articles">記事・要綱をサイト内で読む</a></p>
        </div>
        <div className="ops-proof-list"><article className="implementation-signal" aria-label="小説制作の公開実装"><div><p className="signal-label">小説制作で動いている公開実装</p><h2>GPT小説執筆ライン</h2><p>Chat AIへ外部運用層と必要なProject Stateを組み合わせ、小説制作を継続できるRuntimeとして使う実装です。</p></div><a className="primary-link" href={portalUrl}>小説制作の実装を見る</a></article>
         <article className="implementation-signal image-signal" aria-label="画像生成・画像正本化の公開実装"><div><p className="signal-label">画像生成・画像正本化の独立Runtime</p><h2>絵師さん / IM80</h2><p>IM80 v013 ZERO STARTとして、000_IC、011_G、012_CAを分け、ROUGHから正本化まで扱います。</p></div><a className="primary-link" href={imagePortalUrl}>画像Runtimeを見る</a></article></div>
      </section>

      <section className="section problem" id="definition">
        <div className="section-heading">
          <p className="section-index">WHY</p>
          <h2>AIの能力と、運用の強さは別です。</h2>
        </div>
        <div className="problem-copy">
          <p className="lead">文章を出せることと、長期の仕事を壊さず続けられることは同じではありません。</p>
          <p>何を基準にするか。誰がどこまで決めるか。どの出力を採用するか。次の担当へ何を渡すか。会話が変わっても、現在地をどう残すか。これらを人間の記憶と一回のプロンプトだけに預けず、チャットの外に置いた作業構造として読み込ませます。</p>
        </div>
      </section>

      <section className="section" id="runtime-overlay-definition" aria-labelledby="overlay-title">
        <div className="section-heading compact"><p className="section-index">DEFINITION</p><h2 id="overlay-title">Chat AI Runtime Overlay</h2></div>
        <div className="problem-copy">
          <p>本サイトでいう <strong>Chat AI Runtime Overlay</strong> は、Runtime Overlay一般やAI Runtime一般を定義する語ではありません。</p>
          <p><strong>利用者が基礎モデルを直接変更できない既存のチャット型AIに対し、モデル外部から役割、正本、権限、状態、工程、停止条件、検証、受け渡し等の運用層を重ね、そのチャット環境を用途固有のRuntimeとして機能させる実装方式</strong>を指します。</p>
          <p>OverlayそのものをRuntimeと呼ぶのではありません。<strong>Chat AI + Overlay + 必要なProject State</strong> が、仕事を継続できるRuntimeとして機能します。</p>
          <p className="article-tools"><a href={definitionUrl}>定義・構成要件を読む →</a><a href="/articles/runtime-overlay">サイト内の本文ミラー →</a></p>
        </div>
      </section>

      <section className="section" id="reading" aria-labelledby="reading-title">
        <div className="section-heading compact"><p className="section-index">READ / LEARN / CONNECT</p><h2 id="reading-title">目的から読む、3つの入口。</h2></div>
        <div className="article-cards">{articles.slice(0, 3).map((a) => <a className="article-card" href={`/articles/${a.slug}`} key={a.slug}><span className="article-category">{a.category} / {a.version}</span><h3>{a.title.replace("AI運用設計｜", "")}</h3><p>{a.summary}</p><strong>本文を読む →</strong></a>)}</div>
        <p className="article-tools"><a href="/education">教育特設で、必要な教材から学ぶ</a><a href="/articles">運用思想・実践・編集の記録も読む →</a></p>
      </section>

      <section className="section principles" aria-labelledby="principles-title">
        <div className="section-heading compact">
          <p className="section-index">BASELINE</p>
          <h2 id="principles-title">五つの基本構造</h2>
        </div>
        <div className="principle-list">
          {principles.map((item) => (
            <article className="principle" key={item.number}>
              <div className="principle-meta"><span>{item.number}</span><span>{item.term}</span></div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section questions" aria-labelledby="questions-title">
        <div className="section-heading compact">
          <p className="section-index">BOUNDARY</p>
          <h2 id="questions-title">似ているものとの境界</h2>
        </div>
        <div className="question-list">
          {questions.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section foundations" id="infrastructure" aria-labelledby="foundations-title">
        <div className="section-heading compact">
          <p className="section-index">OPERATIONS FOUNDATION</p>
          <h2 id="foundations-title">長く使うための運用基盤。</h2>
        </div>
        <p className="foundation-lead">
          担当AIだけでは、長期運用は完結しません。状態を管理して環境ごと移す仕組み、
          重要な一部を守る仕組み、置いたファイルを読んで掃除する仕組みを分けて設計します。
        </p>
        <div className="foundation-grid">
          <a className="foundation-card" href="/continuity-infrastructure">
            <span>01 / CONTINUITY</span>
            <h3>継続運用基盤</h3>
            <p>現在状態、担当、権限、監査を制御データとして持ち、Project全体を次の環境へ移します。</p>
            <strong>Project control + full state transfer →</strong>
          </a>
          <a className="foundation-card" href="/protection-and-custody">
            <span>02 / PROTECTION</span>
            <h3>保護・保全サービス</h3>
            <p>壊れると困る対象だけを、明示権限、段階更新、完全性検査、復旧可能な状態で守ります。</p>
            <strong>Scoped protection + custody + recovery →</strong>
          </a>
          <a className="foundation-card" href="/file-lifecycle">
            <span>03 / FILE LIFECYCLE</span>
            <h3>File Lifecycle</h3>
            <p>LibraryやProjectへ置いたファイルを、置く、読む、捨てる工程に分けて扱います。</p>
            <strong>Mount + read + clean →</strong>
          </a>
          <a className="foundation-card" href="/patches">
            <span>04 / PATCH EXTENSION</span>
            <h3>Patch Extension</h3>
            <p>基礎Runtimeを作り直さず、用途別条件を外側から重ねます。</p>
            <strong>Base runtime + patch extension →</strong>
          </a>
        </div>
      </section>

      <section className="implementation" id="implementation">
        <div className="implementation-inner">
          <p className="section-index light">REFERENCE IMPLEMENTATIONS</p>
          <div className="implementation-title-row">
            <h2>用途ごとに、実装を分けて動かす。</h2>
            <span className="status-dot">PUBLIC + CANDIDATE</span>
          </div>
          <p className="implementation-definition">
            同じ運用設計を、創作、画像、企業やチームの業務整理へそれぞれ実装しています。用途が違っても、役割、参照元、停止条件、受け渡し、状態移管を外部へ置く考え方は共通です。
          </p>

          <article className="reference-block">
            <div className="reference-heading">
              <p><span>01</span> CREATIVE PRODUCTION</p>
              <h3>GPT小説執筆ライン</h3>
              <span className="reference-state">PUBLIC</span>
            </div>
            <p className="reference-lead">チャットAIへ役割別Runtimeをマウントし、設計・執筆・文章修正・自由制作・コンテキスト管理・状態移管を分けて動かす、AI小説制作の公開実装です。</p>
            <div className="implementation-grid">
              <div><h4>長編を扱う</h4><p>長文の一貫性、人物と設定、視点と文体、話数間の接続、修正による意味変質、長期間の状態維持を同時に扱います。</p></div>
              <div><h4>役割を分ける</h4><p>設計、執筆、修正を一つの判断へ混ぜず、決めた条件と試す余地を分離します。</p></div>
              <div><h4>状態を引き継ぐ</h4><p>作品の現在地と履歴を会話の記憶だけへ預けず、次の環境でも再開できる形にします。</p></div>
            </div>
            <a className="implementation-cta" href={portalUrl}>
              <span><small>PUBLIC IMPLEMENTATION</small>GPT小説執筆ライン Portal</span>
              <span aria-hidden="true">→</span>
            </a>
          </article>

          <article className="reference-block compact-reference">
            <div className="reference-heading">
              <p><span>02</span> VISUAL PRODUCTION</p>
              <h3>絵師さん / IM80</h3>
              <span className="reference-state">PUBLIC</span>
            </div>
            <p className="reference-lead">画像正本とテキスト正本を参照し、ROUGH、CANONIZATION、CANON_ASSET、ILLUSTRATIONを分ける画像生成・画像正本化の公開実装です。000_ICを制御、011_Gを画像ゲート、012_CAを採用済み画像正本棚として扱います。</p>
            <a className="implementation-cta image-cta" href={imagePortalUrl}>
              <span><small>INDEPENDENT IMAGE RUNTIME</small>絵師さん / IM80 Portal</span>
              <span aria-hidden="true">→</span>
            </a>
          </article>

          <article className="reference-block bl90-reference">
            <div className="reference-heading">
              <p><span>03</span> NON-CREATIVE OPERATIONS</p>
              <h3>司書さん / BL90</h3>
              <span className="reference-state candidate">CANDIDATE</span>
            </div>
            <p className="reference-lead">企業・チームの既存業務情報を探し、正式な参照元を確認し、状態を分け、月報、比較表、引継ぎ、手順、申請資料、棚卸しなどへ整理する業務運用Runtimeの試作実装です。</p>
            <a className="implementation-cta" href={librarianPortalUrl}>
              <span><small>CANDIDATE + DOWNLOADS</small>司書さん / BL90 Portal</span>
              <span aria-hidden="true">→</span>
            </a>
          </article>
        </div>
      </section>



      <section className="section destinations" aria-labelledby="destinations-title">
        <div className="section-heading compact">
          <p className="section-index">DESTINATIONS</p>
          <h2 id="destinations-title">実物と、日々の記録</h2>
        </div>
        <div className="destination-grid">
          <a href={portalUrl}><span>実装と作品</span><strong>GPT小説執筆ライン Portal</strong><small>使い方、担当、作品、公開資料</small></a>
          <a href={noteUrl}><span>記事と工房の日々</span><strong>設計さんのnote</strong><small>記事、SS、制作記録、観測</small></a>
          <a href="https://github.com/nlcws/gpt-novel-line"><span>ソースと配布物</span><strong>GitHub / gpt-novel-line</strong><small>公開Runtimeと構成資料</small></a>
          <a href={archiveUrl}><span>AI向け公開棚</span><strong>Runtime Public Archive</strong><small>構造と境界を読むための索引</small></a>
          <a href="/file-lifecycle"><span>ファイル運用</span><strong>File Lifecycle</strong><small>置く、読む、捨てるを分ける</small></a>
          <a href="/patches"><span>運用層の拡張</span><strong>Patch Extension</strong><small>用途別条件を外側に重ねる公開Patch</small></a>
          <a href={imagePortalUrl}><span>画像生成・画像正本化</span><strong>絵師さん / IM80 Portal</strong><small>v013 ZERO START、000_IC、011_G、012_CA</small></a>
          <a href={librarianPortalUrl}><span>企業・チームの業務整理</span><strong>司書さん / BL90 Portal</strong><small>月報、比較、引継ぎ、手順、申請、棚卸し</small></a>
        </div>
        <p style={{marginTop:"1.25rem"}}><a href="/ai-split-workbench" style={{textDecoration:"underline",fontWeight:700}}>AI Split Workbench｜AIを隣に呼び出すChrome拡張・ストア公開中</a> ／ <a href="/ai-split-workbench/privacy" style={{textDecoration:"underline"}}>プライバシーポリシー</a></p>
      </section>
    </main>
  );
}
