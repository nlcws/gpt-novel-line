import { publicCanonical } from "./public-canonical";
import type { Metadata } from "next";
import "./globals.css";
import "./network-nav.css";
import "./shared-shell.css";
import SharedFooter from "./shared-footer";
import NetworkNav from "./network-nav";
import OpsLocalNav from "./ops-local-nav";
import { operationsSocial } from "./social-metadata";

const siteUrl = "https://ai-agent-operations.harmoniets.chatgpt.site/";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "AIエージェント運用設計｜チャットAIの使い方・業務フロー・教育",
  description: "AIの使い方を基礎から学ぶ教材、チャットAIの役割分担・作業手順・情報管理・停止条件・検証の設計と、小説・画像制作・業務整理の公開実装を紹介します。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/") },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website", locale: "ja_JP", url: siteUrl, siteName: "AIエージェント運用設計", images:[operationsSocial],
    title: "AIエージェント運用設計｜チャットAIの使い方・業務フロー・教育",
    description: "既存のチャットAIへ外部の運用層を読み込ませるChat AI Runtime Overlayと、創作・画像・企業やチームの業務整理への実装例。",
  },
  twitter: { card: "summary_large_image", images:[{url:operationsSocial.url,alt:operationsSocial.alt}], title: "AIエージェント運用設計｜チャットAIの使い方・業務フロー・教育", description: "会話を実行環境として使うChat AI Runtime Overlayと、用途別の実装例。" },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <head>
        <link rel="alternate" type="application/javascript" href="/portable-ui.js" title="共通UIのポータブル実装" />
        <link rel="alternate" type="application/json" href="/portable-ui-manifest.json" title="ポータブルUI検査索引" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="AI向け索引 / llms.txt" />
        <link rel="alternate" type="application/json" href="/site-index.json" title="5サイト共通AI索引" />
      </head>
      <body data-site="ops"><NetworkNav site="ops"/><OpsLocalNav/>{children}<SharedFooter site="ops"/></body>
    </html>
  );
}
