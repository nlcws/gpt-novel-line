import { publicCanonical } from "../../public-canonical";
import type { Metadata } from "next";

const portalUrl = "https://gpt-novel-line-portal.harmoniets.chatgpt.site/";
const patchZipUrl = "/patches/ds90-public-writing-core/DS90_PUBLIC_WRITING_PATCH_v004.zip";
const patchFiles = [
  ["README.md", "/patches/ds90-public-writing-core/README.md", "利用時に最初に読む説明"],
  ["CONDITIONS.md", "/patches/ds90-public-writing-core/CONDITIONS.md", "人間向けのProject条件"],
  ["CONDITIONS.json", "/patches/ds90-public-writing-core/CONDITIONS.json", "機械処理向けのProject条件"],
  ["PUBLIC_WRITING_INITIAL_TEMPLATE_v001.json", "/patches/ds90-public-writing-core/PUBLIC_WRITING_INITIAL_TEMPLATE_v001.json", "初期値テンプレート"],
] as const;

const conditions = [
  ["Patch ID", "DS90.PUBLIC_WRITING.CORE"],
  ["起動条件", "マウント存在だけでは起動しない。明示されたPatch latchを必要とする。"],
  ["対象", "非フィクション公開文章。小説本文そのものではない。"],
  ["媒体", "note、Zenn、あいぺん近況ノート、小説家になろう活動報告/近況など。"],
  ["note境界", "一記事一マガジンを基本にし、複数マガジン所属を前提にしない。"],
  ["出力単位", "本文、主掲載先、タグ案を分けて扱う。"],
  ["禁止", "Project方針で能力上限や禁止事項を広げない。登場人物・座談の事実を捏造しない。"],
] as const;

const outputs = [
  ["ARTICLE_BODY", "公開文章の本文。事実、推測、感想、案内を混ぜずに扱う。"],
  ["PRIMARY_MAGAZINE_DESTINATION", "主掲載先。noteでは一記事一マガジンを前提に判断する。"],
  ["TAG_SUGGESTION", "既存の範囲に沿ったタグ案。場当たり的なタグ生成を標準にしない。"],
] as const;

export const metadata: Metadata = {
  title: "DS90.PUBLIC_WRITING.CORE｜Patch Extension",
  description: "AIエージェント運用設計から派生した公開文章用Patch。マウント存在だけでは起動せず、非フィクション公開文章の条件を狭く固定する。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/patches/ds90-public-writing-core") },
};

export default function Ds90PublicWritingPatchPage() {
  return (
    <main className="detail-page">
      <section className="detail-hero">
        <div className="detail-hero-inner">
          <a className="detail-back" href="/patches">← Patch Extension</a>
          <p className="eyebrow">DS90.PUBLIC_WRITING.CORE</p>
          <h1>公開文章用Patch条件</h1>
          <p className="lead">
            これは運用設計から派生した公開文章用Patchの説明ページです。
            マウント存在だけでは起動せず、valid Public Writing Patch latch が既に有効な時だけ参照します。
          </p>
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">PATCH FILES</p>
        <h2>公開Patchファイル</h2>
        <p>
          <code>DS90.PUBLIC_WRITING.CORE</code> は、公開文章と編集設計のためのProject policyです。
          4ファイルをまとめたPatch ZIPを主パッケージとして公開し、個別ファイルも補助として置いています。
        </p>
        <div className="destination-grid patch-destinations">
          <a href={patchZipUrl}>
            <span>PATCH PACKAGE</span>
            <strong>DS90_PUBLIC_WRITING_PATCH_v004.zip</strong>
            <small>README、条件本文、JSON条件、初期値テンプレートを同梱</small>
          </a>
        </div>
        <p>
          ZIPを展開すると、<code>README.md</code>、<code>CONDITIONS.md</code>、<code>CONDITIONS.json</code>、
          <code>PUBLIC_WRITING_INITIAL_TEMPLATE_v001.json</code> の4ファイルをまとめて投入できます。
        </p>
        <div className="destination-grid patch-destinations">
          {patchFiles.map(([name, href, description]) => (
            <a href={href} key={href}>
              <span>PATCH FILE</span>
              <strong>{name}</strong>
              <small>{description}</small>
            </a>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">CONDITIONS</p>
        <h2>起動条件と対象範囲</h2>
        <table className="translation-table">
          <thead>
            <tr>
              <th>項目</th>
              <th>公開説明</th>
            </tr>
          </thead>
          <tbody>
            {conditions.map(([label, body]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="detail-section">
        <p className="section-index">NOTE ARTICLE</p>
        <h2>note向けの出力単位</h2>
        <p>
          新規記事や実質更新では、本文だけでなく、主掲載先マガジンとタグ案まで同じ納品単位で扱います。
          掲載先が未確認なら推測で決めず、HOLDにします。
        </p>
        <div className="detail-grid">
          {outputs.map(([label, body]) => (
            <article key={label}>
              <span>{label}</span>
              <h3>{label}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <p className="state-note">
          <strong>重要：</strong>Patch資料が存在しても、それだけで有効化された扱いにはしません。起動は明示されたPatch latchに従います。
        </p>
      </section>

      <section className="detail-section">
        <p className="section-index">IMPLEMENTATION</p>
        <h2>小説ライン側の参照先</h2>
        <p>
          GPT小説執筆ラインは、このPatchを公開文章の運用境界として参照します。
          小説本文の設計、執筆、修正とは混ぜず、記事、告知、制作記録、索引案内などの非フィクション公開文章に使います。
        </p>
        <div className="destination-grid patch-destinations">
          <a href={portalUrl}>
            <span>IMPLEMENTATION</span>
            <strong>GPT小説執筆ライン Portal</strong>
            <small>設計、執筆、修正、移管の公開実装</small>
          </a>
        </div>
      </section>
    </main>
  );
}
