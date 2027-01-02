import { publicCanonical } from "./public-canonical";
import type { Metadata } from "next";
import Link from "next/link";
import QuickStart from "./components/quick-start";

const runtimeUrl = "https://runtime-public-archive.harmoniets.chatgpt.site";
const operationsUrl = "https://ai-agent-operations.harmoniets.chatgpt.site";
const noteUrl = "https://note.com/gpt_novel_line";

export const metadata: Metadata = { alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/") } };

const problems = [
  "途中で設定や条件が薄れる",
  "設計と執筆が混ざる",
  "修正で物語の核まで変わる",
  "チャットを移ると作業状態が切れる",
];

const steps = [
  ["設計する", "物語の骨格、条件、進行状態を整える", "DS90"],
  ["執筆する", "話パックから小説本文を立ち上げる", "PW90"],
  ["修正する", "物語を壊さず、完成稿へ寄せる", "TS90"],
  ["公開を決める", "採用、公開、権利判断は人間が行う", "人間"],
] as const;

const choices = [
  ["新しい作品を最初から始めたい", "制作環境一式を新しいGPT Projectへ導入します。", "new-project"],
  ["物語の設計を固めたい", "設定、構成、進行条件を整理します。", "design"],
  ["話パックから本文を書きたい", "設計済みの物語を小説本文へ変換します。", "write"],
  ["書いた本文を完成稿へ寄せたい", "核を守りながら文章を修正します。", "revise"],
  ["正本化せず自由に書かせたい", "本線と分けて、本文の可能性を試します。", "free-write"],
  ["次のチャットへ作業を移したい", "現在の状態をまとめ、制作を継続します。", "transfer"],
] as const;

const featuredWorks = [
  ["PARA:DICE", "/works/paradice", "未来型テーマパークの入口で、『入場する』を十二話かけて描くFoundation編。"],
  ["泣かせない係のおねぇちゃん、世界を盛りすぎる", "/works/sis-project", "世界を盛りながら、泣かせないために走る連作。"],
  ["追伸は必ず。", "/works/tsuishin", "追伸から続いていく年度単位の物語。"],
] as const;

export default function Home() {
  return (
    <main className="portal-main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context": "https://schema.org", "@type": "WebSite", "name": "GPT小説執筆ライン ポータル", "url": "https://gpt-novel-line-portal.harmoniets.chatgpt.site/", "inLanguage": "ja", "alternateName": "GPT Novel Line"}) }} />
      <section className="hero page-shell">
        <div className="hero-copy">
          <p className="hero-edition"><span aria-hidden="true">✳</span> 小説をつくる工房 · GPT NOVEL LINE</p>
          <h1>人間の熱量を、<br />公開できる<br className="hero-break" />小説へ。</h1>
          <p className="hero-lead">
            設計、執筆、修正、移管。それぞれを別のAI Runtimeが担当し、
            長編制作の条件を失わず作品まで運びます。AIへ小説を丸投げする仕組みではありません。
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/works">作品を見る <span aria-hidden="true">↗</span></Link>
            <Link className="button button-secondary" href="#quick-start">使い始める</Link>
            <Link className="text-link" href="/how-it-works">仕組みを見る</Link>
            <Link className="text-link" href="/works/verification-materials">検証資料を見る</Link>
          </div>
        </div>
        <figure className="hero-illustration">
          {/* Original decorative illustration: no depicted book or character claims. */}
          <img src="/workshop-desk.svg" width="640" height="570" alt="" />
          <figcaption><span>設計から、原稿へ。</span><span>THE WRITING WORKSHOP</span></figcaption>
        </figure>
      </section>
      <section className="portal-route-chooser page-shell" aria-label="目的別入口">
        <p className="section-kicker">小説制作ポータル・目的から選ぶ</p>
        <h2>最初に、何をしたいですか？</h2>
        <div className="portal-route-grid">
          <Link href="/works"><i aria-hidden="true">01 / 読む</i><strong>作品を読む</strong><span>公開作品の一覧</span><b aria-hidden="true">↗</b></Link>
          <Link href="#quick-start"><i aria-hidden="true">02 / 書く</i><strong>小説を書き始める</strong><span>新規・既存作品の導入手順</span><b aria-hidden="true">↗</b></Link>
          <Link href="/works/verification-materials"><i aria-hidden="true">03 / 確かめる</i><strong>検証資料を探す</strong><span>話レイヤー・比較・執筆エンジン</span><b aria-hidden="true">↗</b></Link>
          <Link href="/how-it-works"><i aria-hidden="true">04</i><strong>制作工程を知る</strong><span>設計・執筆・修正・移管</span><b aria-hidden="true">↗</b></Link>
          <a href="https://runtime-public-archive.harmoniets.chatgpt.site/#current-downloads"><i aria-hidden="true">05</i><strong>Runtime本体を入手</strong><span>安定版・保存版の配布棚</span><b aria-hidden="true">↗</b></a>
          <Link href="/resources"><i aria-hidden="true">06</i><strong>その他の資料・索引</strong><span>用語・解説・公開文章・履歴</span><b aria-hidden="true">↗</b></Link>
        </div>
      </section>


      <QuickStart />
      <section className="page-section page-shell split-section">
        <div>
          <p className="section-kicker">長編制作で起きること</p>
          <h2>一発のプロンプトでは、<br />長編は守りきれない。</h2>
          <p>
            小説制作が長くなるほど、設定は薄れ、設計と本文が混ざり、修正によって物語の核まで変わりやすくなります。
            GPT小説執筆ラインは、仕事を役割ごとに分けることで、それぞれの工程を安定させます。
          </p>
        </div>
        <ul className="problem-list">
          {problems.map((problem) => <li key={problem}>{problem}</li>)}
        </ul>
      </section>

      <section className="page-section page-shell">
        <div className="section-intro">
          <p className="section-kicker">制作の流れ</p>
          <h2>役割を分けて、作品を運ぶ</h2>
        </div>
        <ol className="pipeline">
          {steps.map(([title, body, code], index) => (
            <li key={title}>
              <span className="step-number">{index + 1}</span>
              <div><h3>{title}</h3><p>{body}</p></div>
              <small>{code}</small>
            </li>
          ))}
        </ol>
        <div className="support-roles">
          <p><strong>自由に試す</strong><span>正本化せず本文を走らせる</span><small>NW22</small></p>
          <p><strong>作業を移す</strong><span>次のチャットへ環境を渡す</span><small>MT00</small></p>
          <p><strong>話を切り出す</strong><span>執筆用の話パックを作る</span><small>SP00</small></p>
          <p><strong>最初から始める</strong><span>新規Projectを棚立てする</span><small>MT00_BOOTSTRAP_EA</small></p>
        </div>
      </section>

      <section className="page-section page-shell">
        <div className="section-intro">
          <p className="section-kicker">入口</p>
          <h2>いま、何をしたいですか？</h2>
        </div>
        <div className="choice-grid">
          {choices.map(([title, body, anchor]) => (
            <Link key={anchor} className="choice-card" href={`/start#${anchor}`}>
              <h3>{title}</h3><p>{body}</p><span>使い方を見る</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="page-section page-shell">
        <div className="section-intro section-intro-row">
          <div><p className="section-kicker">作品</p><h2>このラインから生まれた作品</h2></div>
          <Link className="text-link" href="/works">すべての作品を見る</Link>
        </div>
        <div className="works-grid">
          {featuredWorks.map(([title, href, body]) => (
            <Link key={href} className="work-card" href={href}><h3>{title}</h3><p>{body}</p><span>作品を見る</span></Link>
          ))}
        </div>
      </section>

      <section className="page-section page-shell share-section">
        <div><p className="section-kicker">紹介用</p><h2>この仕組みを紹介するなら</h2></div>
        <blockquote>
          GPT小説執筆ラインは、AIへ小説を丸投げする仕組みではなく、設計・執筆・修正・移管を役割分担して、
          長編制作を継続するための自由利用可能なチャットAI用Runtime群です。
        </blockquote>
        <div className="share-links">
          <a href={runtimeUrl}>Runtime正本を見る</a>
          <a href={operationsUrl}>AIエージェント運用設計を読む</a>
          <Link href="https://ai-agent-operations.harmoniets.chatgpt.site/patches/ds90-public-writing-core">公開文章パッチを見る</Link>
        </div>
      </section>
    </main>
  );
}
