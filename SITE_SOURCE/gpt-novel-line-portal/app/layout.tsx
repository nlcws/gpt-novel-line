import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PortalHeader } from "./components/portal-shell";
import "./globals.css";
import "./network-nav.css";
import "./shared-shell.css";
import SharedFooter from "./shared-footer";
import NetworkNav from "./network-nav";
import { socialImage } from "./social-image";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://gpt-novel-line-portal.harmoniets.chatgpt.site"),
  title: "AIで小説を書く・長編制作の運用設計｜GPT小説執筆ライン ポータル",
  description:
    "ChatGPTで小説を制作するための設計・執筆・推敲・チャット移管の役割分担と、話レイヤー・検証資料・公開作品・Runtimeへの案内。",
  openGraph: { siteName: "GPT小説執筆ライン ポータル", locale: "ja_JP", images: [socialImage] },
  twitter: { card: "summary_large_image", images: [socialImage] },
  keywords: [
    "AIエージェント運用設計",
    "AI Agent Operations",
    "multi-agent workflow",
    "multi-agent system",
    "Agent Governance",
    "AIガバナンス",
    "AI agent",
    "role separation",
    "responsibility separation",
    "authority boundary",
    "source of truth",
    "handoff",
    "validation",
    "quality gate",
    "audit trail",
    "state management",
    "lifecycle management",
    "migration",
    "bootstrap",
    "human-in-the-loop",
    "long-running workflow",
    "AI運用",
    "AI工程設計",
    "長期運用",
    "GPT小説執筆ライン",
    "GPT Novel Line",
    "AI novel runtime",
    "AI Runtime Overlay",
    "AIランタイムオーバーレイ",
    "Chat AI Mounted Runtime",
    "チャットAIマウント型ランタイム",
    "AI writing runtime",
    "AI fiction workflow",
    "LLM novel pipeline",
    "runtime prompt system",
    "DS90",
    "PW90",
    "TS90",
    "NW22",
    "MT00",
    "SP00",
    "マウント移管",
    "話パック",
    "Runtime Commentary",
    "運用メモ",
    "history.txt",
    "notes.txt",
    "Public Release Policy",
    "Runtime Freedom Declaration",
    "free AI novel runtime",
    "no attribution required",
    "free runtime use",
    "公開リンク",
    "GPT Novel Line links",
    "ランタイム公開棚",
    "初期配置ZIP",
    "PROJECT_SETUP_SHELF",
    "となりの編集者",
    "GitHub",
    "nlcws",
    "あいぺん",
    "小説家になろう",
    "Dropbox公開棚",
    "AI小説とは",
    "ChatGPTで小説を書く方法",
    "小説プロンプトとは",
    "ランタイムとは",
    "話パックとは",
    "マウント移管とは",
    "AI小説",
    "ChatGPT小説",
    "AI小説プロンプト",
    "小説AI",
    "長編小説",
    "工程設計",
    "プロンプト集",
    "チャット移管",
    "AI作業環境",
    "設計さん",
    "ヌル",
    "梱包妖精",
    "マウント移管ランタイム",
    "AI運用",
    "AI工程設計",
    "作業環境再現",
  ],
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="AI向け索引 / llms.txt" />
      </head>
      <body data-site="novel"
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NetworkNav site="novel"/>
        <PortalHeader />
        {children}

      <SharedFooter site="novel"/></body>
    </html>
  );
}
