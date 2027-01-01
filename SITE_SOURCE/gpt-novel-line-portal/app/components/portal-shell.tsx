import Link from "next/link";

const navigation = [
  ["トップ", "/"],
  ["使う", "/start"],
  ["仕組み", "/how-it-works"],
  ["検証資料", "/works/verification-materials"],
  ["作品", "/works"],
  ["資料・索引", "/resources"],
] as const;

export function PortalHeader() {
  return (
    <header className="portal-header">
      <div className="portal-header-inner shared-local-header">
        <Link className="portal-brand" href="/" aria-label="GPT小説執筆ライン はじめに">
          GPT小説執筆ライン
        </Link>
        <nav className="portal-navigation portal-desktop-navigation" aria-label="主要なページ">
          {navigation.map(([label, href]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>
        <details className="portal-mobile-menu">
          <summary>メニュー</summary>
          <nav aria-label="スマートフォン用の主要なページ">
            {navigation.map(([label, href]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
