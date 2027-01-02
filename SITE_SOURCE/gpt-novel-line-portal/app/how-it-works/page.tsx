import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";
import Link from "next/link";
import {conceptPages} from "../ja/concepts/data";

const operationsUrl = "https://ai-agent-operations.harmoniets.chatgpt.site";

export const metadata: Metadata = {
  title: "仕組み | GPT小説執筆ライン",
  description: "設計・執筆・修正・移管を分けて長編制作を継続する仕組み。",
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/how-it-works") },
};

const roles = [
  ["設計", "DS90 / 設計さん", "物語の核、設定、構成、現在地を整理する。"],
  ["話の切り出し", "SP00 / ナル", "設計棚から、一話を執筆するための情報を切り出す。"],
  ["執筆", "PW90 / 執筆さん", "話パックを受け取り、小説本文を書く。"],
  ["修正", "TS90 / 修正刃さま", "核を守りながら、本文を完成稿へ寄せる。"],
  ["自由作業", "NW22 / 野良ちゃん", "通常工程の外で、採用前の本文を自由に試す。"],
  ["移管", "MT00 / ヌル", "制作環境を梱包し、次のチャットへ渡す。"],
  ["初回配置", "MT00_BOOTSTRAP_EA / エーア", "空のGPT Projectへ最初の制作環境を作る。"],
] as const;

export default function HowItWorksPage() {
  return (
    <main className="portal-main">
      <header className="page-hero page-shell">
        <p className="section-kicker">仕組み</p>
        <h1>小説制作を、<br />ひとつのAIに背負わせない</h1>
        <p>
          設計するAI、書くAI、直すAI、作業を移すAIを分けています。
          それぞれの担当範囲を限定することで、長い制作でも作品の条件を保ちやすくします。
        </p>
      </header>

      <section className="page-section page-shell split-section">
        <div><p className="section-kicker">基本</p><h2>分けるのは、能力ではなく仕事</h2></div>
        <div className="reading-copy">
          <p>一つのAIへ「考える・書く・直す・記録する」を同時に任せると、作業中に判断基準が混ざります。</p>
          <p>担当を分け、受け渡す情報と変更してよい範囲を決めることで、同じ作品を長く扱える制作環境にします。</p>
          <p>作品の核、採用、破棄、公開を決めるのは人間です。</p>
        </div>
      </section>

      <section className="page-section page-shell">
        <div className="section-intro"><p className="section-kicker">担当</p><h2>七つの役割</h2></div>
        <div className="role-table">
          {roles.map(([role, name, body]) => (
            <article key={name}><p>{role}</p><h3>{name}</h3><span>{body}</span></article>
          ))}
        </div>
      </section>

      <section className="page-section page-shell split-section">
        <div><p className="section-kicker">外から内へ</p><h2>一般的な考え方を、小説制作へ</h2></div>
        <div className="reading-copy">
          <p>役割分担、参照元の固定、引き継ぎ、検査、状態管理といった一般的なAIエージェント運用を、小説制作向けに実装しています。</p>
          <div className="inline-links">
            <a href={operationsUrl}>AIエージェント運用設計</a>
            <Link href="https://ai-agent-operations.harmoniets.chatgpt.site/terms">このサイトでの呼び方</Link>
          </div>
        </div>
      </section>
      <section id="concepts" className="page-section page-shell">
      <div className="section-intro"><p className="section-kicker">小説制作の考え方</p><h2>用語と工程を、必要なときに掘り下げる</h2><p>AI的な文章を量産するための仕組みではありません。作品の核、熱源、採用、破棄、公開判断は使用者が握ります。以下は補助解説であり、Runtime正本や作業条件を上書きしません。</p></div>
      <div className="concept-disclosures">{conceptPages.map(page=><details key={page.slug} id={"concept-"+page.slug}><summary>{page.title}</summary><p>{page.punch}</p><p>{page.summary}</p>{page.sections.map(section=><section key={section.heading}><h3>{section.heading}</h3>{section.body.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</section>)}</details>)}</div>
    </section>
    </main>
  );
}
