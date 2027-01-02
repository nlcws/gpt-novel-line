import { publicCanonical } from "./public-canonical";
import type { Metadata } from "next";
import "./globals.css";
import "./network-nav.css";
import "./shared-shell.css";
import SharedFooter from "./shared-footer";
import NetworkNav from "./network-nav";

export const metadata: Metadata = {
  metadataBase: new URL("https://business-librarian-runtime.harmoniets.chatgpt.site"),
  title: "AI業務整理・情報検索・資料確認｜司書さん / BL90",
  description:
    "企業・チームの既存業務情報を検索・実読・確認し、保留や確認済み状態を分けて整理するAI業務運用Runtime。現行配布BL90 v008接続候補と旧v004セットを区別して案内。",
  alternates: {
    canonical: publicCanonical("business-librarian-runtime", "/") ,
  },
  openGraph: {
    type: "website",
    locale: "ja_JP", siteName: "司書さん / BL90",
    title: "AI業務整理・情報検索・資料確認｜司書さん / BL90",
    description: "企業・チームの既存業務情報を検索・実読・確認し、保留や確認済み状態を分けて整理するAI業務運用Runtime。現行配布BL90 v008接続候補と旧v004セットを区別して案内。",
    url: "https://business-librarian-runtime.harmoniets.chatgpt.site/",
    images: [{ url: "https://business-librarian-runtime.harmoniets.chatgpt.site/ogp.png", width: 1200, height: 630, alt: "司書さん / BL90｜必要な情報を、使える形に。書棚と資料確認のイラスト" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI業務整理・情報検索・資料確認｜司書さん / BL90",
    description: "企業・チームの既存業務情報を検索・実読・確認し、保留や確認済み状態を分けて整理するAI業務運用Runtime。現行配布BL90 v008接続候補と旧v004セットを区別して案内。",
    images: ["https://business-librarian-runtime.harmoniets.chatgpt.site/ogp.png"],
  },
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
        <link rel="alternate" type="text/plain" href="/llms.txt" title="AI向け索引 / llms.txt" />
      </head>
      <body data-site="librarian" className="antialiased"><NetworkNav site="librarian"/>{children}<SharedFooter site="librarian"/></body>
    </html>
  );
}
