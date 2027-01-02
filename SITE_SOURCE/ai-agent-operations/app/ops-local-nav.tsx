"use client";
import {usePathname} from "next/navigation";
import EducationNav from "./education/education-nav";

export default function OpsLocalNav(){
 const path=usePathname() || "/";
 if(path==="/education" || path.startsWith("/education/")) return <EducationNav library={path==="/education/library"}/>;
 return <header className="site-header shared-local-header">
        <a className="site-name" href="/#top" aria-label="総合玄関へ">
          <span className="mark" aria-hidden="true" />
          <span>AIエージェント運用設計</span>
        </a>
        <nav className="desktop-nav" aria-label="ページ内ナビゲーション">
          <a href="/#destinations">行き先</a><a href="/#definition">考え方</a>
          <a href="/articles">記事・要綱</a>
          <a href="/#infrastructure">運用基盤</a><a href="/articles/runtime-factory">構成工房</a>
          <a href="/#implementation">実装例</a>
          <details className="ops-nav-more"><summary>資料・設定</summary><div><a href="/file-lifecycle">File Lifecycle</a><a href="/patches">Patch</a><a href="/#use">利用条件</a><a href="/terms">用語対照表</a><a href="/llms.txt">AI向け索引</a><a href="/site-index.json">総合索引 JSON</a><a href="/contact">お問い合わせ</a></div></details>
        </nav>
        <details className="mobile-nav">
          <summary>メニュー</summary>
          <nav aria-label="スマートフォン用ページ内ナビゲーション">
            <a href="/#destinations">行き先</a><a href="/#definition">考え方</a>
            <a href="/articles">記事・要綱</a>
            <a href="/#infrastructure">運用基盤</a><a href="/articles/runtime-factory">構成工房</a>
            <a href="/file-lifecycle">File</a>
            <a href="/patches">Patch</a>
            <a href="/#implementation">実装例</a>
            <a href="/#use">利用条件</a><a href="/terms">用語対照表</a>
            <a href="/llms.txt">AI向け索引</a><a href="/site-index.json">総合索引 JSON</a><a href="/contact">お問い合わせ</a>
          </nav>
        </details>
      </header>;
}
