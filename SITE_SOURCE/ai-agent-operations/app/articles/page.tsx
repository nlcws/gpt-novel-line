import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";
import { articles, articleOrigin, articleGroups } from "./data";

export const metadata: Metadata = {
  title: "運用設計の記事・要綱 | AIエージェント運用設計",
  description: "定義正本、初心者教材、複数Skill連鎖、Bottom-up、構成工房の公開記事を用途から探す。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/articles") },
};

export default function ArticlesPage() {
  return (
    <main className="detail-page">
      <header className="detail-hero"><div className="detail-hero-inner">
        <a className="detail-back" href="/">← AIエージェント運用設計</a>
        <p className="section-index light">ARTICLES / DEFINITIONS / PRACTICE</p>
        <h1>運用設計を、<br /><span>本文から読む。</span></h1>
        <p className="lead">はじめて学ぶ人、定義を確かめる人、複数のSkillをつなぐ人へ。目的に合う入口を選べます。</p>
      </div></header>
      <aside className="detail-section education-article-entry"><h2>AIと仕事をつくる｜教育・学習コース</h2><p>初めて学ぶ人、教材で試したい人、運用設計を段階的に学びたい人は、教育の特設入口から。既存の記事・要綱はこのページにそのまま残っています。</p><p className="article-tools"><a href="/education">教育の総合入口へ</a></p></aside><section className="detail-section" aria-labelledby="reading-title">
        <h2 id="reading-title">まず読む3本</h2>
        <p>学習はFoundationsから。言葉の範囲は定義正本で確認し、連鎖を組むときはSkill Chainへ進みます。</p>
        <div className="article-cards">
          {articles.slice(0, 3).map((a) => <a className="article-card" href={`/articles/${a.slug}`} key={a.slug}>
            <span className="article-category">{a.category} / {a.version}</span><h3>{a.title.replace("AI運用設計｜", "")}</h3><p>{a.summary}</p><strong>本文を読む →</strong>
          </a>)}
        </div>
      </section>
      <nav className="detail-section article-group-nav" aria-label="目的から記事を選ぶ">
        <p>本文ミラー {articles.length}本。学習・運用・実装を目的別に選べます。</p>
        <div className="article-tools">{articleGroups.map((g) => <a key={g.id} href={`#${g.id}`}>{g.title}</a>)}</div>
      </nav>
      {articleGroups.map((group) => <section className="detail-section" id={group.id} aria-labelledby={`${group.id}-title`} key={group.id}>
        <h2 id={`${group.id}-title`}>{group.title}</h2>
        <p>{group.description}</p>
        <div className="article-cards">
          {articles.slice(3).filter((a) => a.group === group.id).map((a) => <a className="article-card" href={`/articles/${a.slug}`} key={a.slug}>
            <span className="article-category">{a.seriesLabel || a.category} / note表記 {a.published}</span><h3>{a.title.replace("AI運用設計｜", "")}</h3><p>{a.summary}</p><strong>本文を読む →</strong>
          </a>)}
        </div>
      </section>)}
      <section className="detail-section" aria-labelledby="new-routes-title">
        <h2 id="new-routes-title">仕事から組み立て、長く運用する</h2>
        <p>新しい仕組みが必要な理由から、実際の仕事と継続の条件まで順に読めます。</p>
        <div className="article-cards">
          <a className="article-card" href="/articles/bottom-up"><span className="article-category">連載案内 / 全11回</span><h3>設計さんとBottom-up</h3><p>仕事の切り分け、受け渡し、検収、保守を第1回から原典で読む。</p><strong>順番に読む →</strong></a>
          <a className="article-card" href="/articles/runtime-factory"><span className="article-category">公開Runtime / 構成工房 KC90</span><h3>Runtimeを作るRuntime。構成工房</h3><p>本体の使い方、スキル資材庫、構築原則、製造・改修・検証の公開入口。</p><strong>構成工房を開く</strong></a>
          <a className="article-card" href="https://note.com/gpt_novel_line/n/n8cd2e3899377"><span className="article-category">解説 / note原典</span><h3>道具を買っても、仕事は続かない</h3><p>Runtime Overlayの定義を、仕事場の作り方から読む。</p><strong>原典を読む →</strong></a>
          <a className="article-card" href="https://note.com/gpt_novel_line/n/n83f3599f3716"><span className="article-category">解説 / note原典</span><h3>AIを何体つないでも、それだけでは仕事にならない</h3><p>複数Skillの連鎖と、完成させる仕事の関係を考える。</p><strong>原典を読む →</strong></a>
          <a className="article-card" href="https://note.com/gpt_novel_line/n/ne73e279b2b99"><span className="article-category">設計論 / note原典</span><h3>個人開発は制作主体で考える。運用は成果構造で考える</h3><p>制作する人の単位と、運用で引き受ける成果の単位を整理する。</p><strong>原典を読む →</strong></a>
        </div>
      </section>
      <section className="detail-section" aria-labelledby="cases-title">
        <h2 id="cases-title">構成を分解して読む</h2>
        <div className="article-cards"><a className="article-card" href="/articles/skill-chain/pw90"><span className="article-category">構造解説 / PW90 Skill Shelf v001</span><h3>執筆さんを、13のSkillシェルから読む</h3><p>依存、経路、本文を書く権限、SUCCESSの権限、引継ぎを、実ファイルへ対応づけます。</p><strong>実例解説を読む →</strong></a></div>
      </section>
      <section className="detail-section">
        <h2>出典と実物へ</h2>
        <p>移植記事の本文はnote公開記事から取得しています。定義正本は元の要綱、Skill連鎖の要綱はDraft v0.1です。日付はnoteの表記で、本文は確認日時点の写しです。最終改訂日を示すものではありません。構造解説は参照した梱包物と確認範囲を別に示します。</p>
        <p className="article-tools"><a href="/articles/index.json">出典・本文索引 JSON</a><a href="/llms.txt">AI向け索引</a><a href="https://runtime-public-archive.harmoniets.chatgpt.site/">Runtimeの実物・配布状況</a><a href="https://gpt-novel-line-portal.harmoniets.chatgpt.site/#quick-start">小説を一話書き始める</a></p>
      </section>
    </main>
  );
}
