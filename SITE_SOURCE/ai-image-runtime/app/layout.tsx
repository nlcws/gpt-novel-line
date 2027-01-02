import { publicCanonical } from "./public-canonical";
import type { Metadata } from "next";
import "./globals.css";
import "./network-nav.css";
import "./shared-shell.css";
import SharedFooter from "./shared-footer";
import NetworkNav from "./network-nav";

const siteUrl = "https://ai-image-runtime.harmoniets.chatgpt.site/";
const shareImage = {
  url: new URL("/og-image.png", siteUrl).href,
  width: 1200,
  height: 630,
  alt: "絵師さん / IM80。絵を出す前に、その世界を読む。制作工程の概念図。",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "AI画像生成・画像編集・キャラクター設定の管理｜絵師さん / IM80",
  description: "キャラクターの参照画像や文章設定を管理し、画像生成・画像編集・生成前確認・採用済み画像の管理・移管を分けるチャットAI用Runtime。現行IM80 v013と初回投入セットを公開。",
  alternates: { canonical: publicCanonical("ai-image-runtime", "/") },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website", locale: "ja_JP", url: siteUrl, siteName: "AI画像生成・画像編集Runtime",
    title: "絵を出す前に、その世界を読む｜絵師さん / IM80",
    description: "画像正本とテキスト正本を読み、設計、生成、正本化を一つの工程として扱うチャットAI用画像Runtime。",
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", title: "AI画像生成・画像正本化Runtime｜絵師さん / IM80", description: "正本を読み、設計し、承認後に候補から正本化まで扱う画像Runtime。", images: [{ url: shareImage.url, alt: shareImage.alt }] },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="AI向け索引 / llms.txt" />
      </head>
      <body data-site="image"><NetworkNav site="image"/>{children}<SharedFooter site="image"/></body>
    </html>
  );
}
