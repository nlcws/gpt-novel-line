import type { Metadata } from "next";
import { createElement, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { articles, articleOrigin, type ArticleNode } from "../data";

const tags = new Set(["p", "h2", "h3", "h4", "h5", "h6", "pre", "code", "blockquote", "ol", "ul", "li", "table", "thead", "tbody", "tr", "th", "td", "figure", "figcaption", "img", "a", "strong", "b", "em", "i", "br", "hr", "del", "sup", "sub"]);

function renderNode(node: ArticleNode, key: string): ReactNode {
  if (typeof node === "string") return node;
  const children = node.children.map((child, i) => renderNode(child, `${key}-${i}`));
  if (!tags.has(node.tag)) return children;
  const props: Record<string, unknown> = { key };
  if (node.tag === "a" && node.href && /^https?:\/\//.test(node.href)) props.href = node.href;
  if (node.tag === "img") {
    if (!node.src || !/^https?:\/\//.test(node.src)) return null;
    return createElement("img", { key, src: node.src, alt: node.alt ?? "", loading: "lazy" });
  }
  if (["th", "td"].includes(node.tag)) {
    props.colSpan = node.colSpan;
    props.rowSpan = node.rowSpan;
  }
  if (/^h[2-6]$/.test(node.tag)) props.id = `section-${key}`;
  if (["br", "hr"].includes(node.tag)) return createElement(node.tag, props);
  const element = createElement(node.tag, props, children);
  return node.tag === "table" ? <div className="article-table" key={key}>{element}</div> : element;
}

export function generateStaticParams() { return articles.map((a) => ({ slug: a.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  if (!a) return {};
  return { title: `${a.title} | 本文ミラー`, description: a.summary, alternates: { canonical: a.url } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  if (!a) notFound();
  const nodes = a.nodes as ArticleNode[];
  const toc = nodes.flatMap((node, i) => typeof node !== "string" && /^h[23]$/.test(node.tag) ? [{ i, node }] : []);
  const label = (node: ArticleNode): string => typeof node === "string" ? node : node.children.map(label).join("");
  const series = a.seriesId ? articles.filter((item) => item.seriesId === a.seriesId).sort((x, y) => x.seriesOrder - y.seriesOrder) : [];
  const position = series.findIndex((item) => item.slug === a.slug);
  const previous = series.length ? series[(position - 1 + series.length) % series.length] : null;
  const next = series.length ? series[(position + 1) % series.length] : null;
  const seriesNav = series.length ? <nav className="article-series state-note" aria-label="AI実装階層シリーズ">
    <strong>AI実装階層シリーズ：本線5本・外伝4本</strong>
    <div className="article-tools">{previous && <a href={`/articles/${previous.slug}`}>← {previous.seriesLabel}</a>}<a href="/articles#series-main">シリーズ一覧</a>{next && <a href={`/articles/${next.slug}`}>{next.seriesLabel} →</a>}</div>
    <ol>{series.map((item) => <li key={item.slug}><a href={`/articles/${item.slug}`} aria-current={item.slug === a.slug ? "page" : undefined}>{item.seriesLabel}：{item.title}</a></li>)}</ol>
  </nav> : null;
  return (
    <main className="detail-page article-page">
      <header className="detail-hero"><div className="detail-hero-inner">
        <a className="detail-back" href="/articles">← 運用設計の記事・要綱</a>
        <p className="section-index light">{a.category} / {a.version}</p>
        <h1>{a.title.replace("AI運用設計｜", "")}</h1>
        <p className="lead">{a.summary}</p>
        <p className="article-source">設計さん · note表記日 {a.published} · 本文確認 {a.readAt}</p>
      </div></header>
      <div className="article-layout">
        <aside className="article-sidebar">
          <details className="article-toc"><summary>目次</summary><nav aria-label="記事の目次">{toc.map(({ node, i }) => <a key={i} href={`#section-${i}`}>{label(node)}</a>)}</nav></details>
          <div className="article-tools"><a href={a.url}>noteの原文</a><a href={`/articles/${a.slug}.txt`}>本文 TXT</a><a href="/articles/index.json">出典索引 JSON</a></div>
        </aside>
        <div className="article-reading">
          {a.slug === "skill-chain" && <div className="state-note"><strong>具体例から読む：</strong> <a href="/articles/skill-chain/pw90">執筆さんを13のSkillシェルから読む →</a><p>Dependency・Route・Authorityを、実際の梱包構成と対応づける解説です。</p></div>}
          <div className="state-note">
            {a.status === "FIXED_DEFINITION" ? <><strong>固定された定義正本の本文ミラー。</strong> 定義の参照先はnoteの原文です。本文中の改変禁止表記を保持しています。</> : a.status === "DRAFT_SPEC" ? <><strong>Draft v0.1。</strong> 業界標準や正式な国際標準ではありません。原文の要件強度と適用範囲をそのまま掲載しています。</> : <><strong>確認日時点のnote本文。</strong> note表記日は最終改訂日を示すものではありません。記事内の報告・評価と、現在の製品能力やRuntime配布状況を区別してください。</>}
          </div>
          {a.scopeNote && <div className="state-note article-scope"><strong>この記事の参照範囲</strong><p>{a.scopeNote}</p>{a.status === "HISTORICAL_TERMINOLOGY" && <a href="/articles/runtime-overlay">現在の定義正本を読む →</a>}{["ds90-project-zero-start", "first-novel-guide"].includes(a.slug) && <a href="https://gpt-novel-line-portal.harmoniets.chatgpt.site/#quick-start">現在のQuick Startへ →</a>}</div>}
          {seriesNav}
          <article className="article-prose">{nodes.map((node, i) => renderNode(node, String(i)))}</article>
          {seriesNav}
          <div className="article-end"><p>原文：<a href={a.url}>{a.title}</a></p><p>記事本文を移植し、noteの共通フッター・記事UIを省いています。</p><a href="/articles">ほかの記事を読む →</a></div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: a.title, author: { "@type": "Person", name: "設計さん" }, datePublished: a.published, isBasedOn: a.url, url: `${articleOrigin}/articles/${a.slug}`, inLanguage: "ja" }).replace(/</g, "\\u003c") }} />
    </main>
  );
}
