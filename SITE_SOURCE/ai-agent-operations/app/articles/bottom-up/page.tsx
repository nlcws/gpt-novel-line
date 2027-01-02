import { publicCanonical } from "../../public-canonical";
import type { Metadata } from "next";
import { bottomUp, noteArticle } from "../reading-routes";

export const metadata: Metadata = {
  alternates: { canonical: publicCanonical("ai-agent-operations", "/articles/bottom-up") },
  title: "Bottom-upを第1回から読む | AIエージェント運用設計",
  description: "仕事の切り分けから受け渡し、検収、保守まで。設計さんとBottom-up全11回の原典を順に読む案内。",
};

export default function BottomUpPage() {
  return <main className="detail-page">
    <header className="detail-hero"><div className="detail-hero-inner">
      <a className="detail-back" href="/articles">← 運用設計の記事・要綱</a>
      <p className="section-index light">BOTTOM-UP / READING GUIDE</p>
      <h1>仕事から組み立てる。<br /><span>Bottom-upを第1回から読む。</span></h1>
      <p className="lead">設計さんを例に、仕事を分け、渡し、検収し、後から見直すところまで辿る全11回の案内です。</p>
    </div></header>
    <section className="detail-section">
      <h2>原典とこの案内</h2>
      <p>各回の本文はnoteで公開されています。以下の説明は、原典を探すためのサイト側の案内です。第12部の<a href={noteArticle("nbb8b6cc6bacd")}>Bottom-up Runtime構築原則</a>は、この連載が参照する設計原則を読む入口です。特定のRuntimeがすでにその原則を実装済みだという意味ではありません。</p>
      <ol className="reading-list">{bottomUp.map((entry, index) => <li key={entry.id}>
        <span className="article-category">第{index + 1}回</span>
        <h3><a href={noteArticle(entry.id)}>{entry.title}</a></h3>
        <p>{entry.summary}</p>
      </li>)}</ol>
      <p>全体像から入りたい場合は<a href={noteArticle("n2930df5d099c")}>AI運用思想・設計HUB</a>へ。言葉の定義は<a href="/articles/runtime-overlay">Chat AI Runtime Overlay 要綱</a>へ戻れます。</p>
    </section>
  </main>;
}
