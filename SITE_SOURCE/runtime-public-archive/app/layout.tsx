import { publicCanonical } from "./public-canonical";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./network-nav.css";
import "./shared-shell.css";
import SharedFooter from "./shared-footer";
import NetworkNav from "./network-nav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://runtime-public-archive.harmoniets.chatgpt.site/"),
  alternates: { canonical: publicCanonical("runtime-public-archive", "/") },
  robots: { index: true, follow: true },
  title: "AI Runtimeの配布・仕様・原文資料｜Runtime Public Archive",
  description:
    "チャットAI用RuntimeのZIP配布と原文閲覧。2026年末の0000安定版17点を優先し、小説制作・画像生成・業務整理・移管・保護の旧400/300番台は保存。版とSHA-256を公開。",
  openGraph: {
    title: "AI Runtimeの配布・仕様・原文資料｜Runtime Public Archive",
    description: "チャットAI用RuntimeのZIP配布と原文閲覧。2026年末の0000安定版17点を優先し、小説制作・画像生成・業務整理・移管・保護の旧400/300番台は保存。版とSHA-256を公開。",
    url: "https://runtime-public-archive.harmoniets.chatgpt.site/",
    type: "website",
    siteName: "Runtime Public Archive",
    locale: "ja_JP",
    images: [{
      url: "https://runtime-public-archive.harmoniets.chatgpt.site/ogp.png",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "用途別Runtime公開棚。使うものを探す。中身を確かめる。0000年末安定版、400番台前回公開分、300番台旧公開分。",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Runtimeの配布・仕様・原文資料｜Runtime Public Archive",
    description: "チャットAI用RuntimeのZIP配布と原文閲覧。2026年末の0000安定版17点を優先し、小説制作・画像生成・業務整理・移管・保護の旧400/300番台は保存。版とSHA-256を公開。",
    images: ["https://runtime-public-archive.harmoniets.chatgpt.site/ogp.png"],
  },
  keywords: [
    "Runtime Public Archive",
    "GPT小説執筆ライン",
    "IM80",
    "IM80 v013",
    "BL90",
    "000_IC",
    "011_G",
    "012_CA",
    "000_BC",
    "Vault Runtime",
    "AI readable runtime shelf",
    "DS90",
    "PW90",
    "TS90",
    "NW22",
    "START_HERE",
    "READ_ORDER",
    "ALWAYS_READ",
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
        <link rel="alternate" type="application/javascript" href="/portable-archive.js" title="共通UIのポータブル実装" />
        <link rel="alternate" type="application/json" href="/portable-archive-manifest.json" title="ポータブルUI検査索引" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="AI向け索引 / llms.txt" />
      </head>
      <body data-site="archive"
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NetworkNav site="archive"/>
        {children}
      <SharedFooter site="archive"/></body>
    </html>
  );
}
