import { publicCanonical } from "../../public-canonical";
import type { Metadata } from "next";
import { noteArticle } from "../reading-routes";

export const metadata: Metadata = {
  alternates: { canonical: publicCanonical("ai-agent-operations", "/articles/runtime-factory") },
  title: "Runtimeを作るRuntime、構成工房 | AIエージェント運用設計",
  description: "Runtimeの製造・改修・検証・保守を担う構成工房について、公開記事への読書案内。",
};

export default function RuntimeFactoryPage() {
  return <main className="detail-page">
    <header className="detail-hero"><div className="detail-hero-inner">
      <a className="detail-back" href="/articles">← 運用設計の記事・要綱</a>
      <p className="section-index light">RUNTIME / DESIGN</p>
      <h1>Runtimeを作るRuntime。<br /><span>構成工房が必要になった理由。</span></h1>
      <p className="lead">複数のRuntimeを長く育てるために、製造・改修・検証・保守を一つの仕事として考える。</p>
    </div></header>
    <section className="detail-section">
      <h2>公開記事を読む</h2>
      <p>構成工房の復帰を扱う<a href={noteArticle("nb7dd75d48538")}>note原典</a>では、Runtimeが増えた後の起動導線、依存、権限、検証、移管をどう扱うかを考えています。内部用Runtimeの配布案内ではありません。この記事の対象時点は2026年11月です。</p>
      <p>仕事を機能へ切り分ける考え方は<a href="/articles/bottom-up">Bottom-up全11回の案内</a>から。定義の基準は<a href="/articles/runtime-overlay">Chat AI Runtime Overlay 要綱</a>から確認できます。公開済みのRuntime実体を探す場合は<a href="https://runtime-public-archive.harmoniets.chatgpt.site/">Runtime公開棚</a>を参照してください。</p>
    </section>
  </main>;
}
