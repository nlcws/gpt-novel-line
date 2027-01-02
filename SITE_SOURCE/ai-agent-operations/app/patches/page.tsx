import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";

const publicWritingPatchUrl = "/patches/ds90-public-writing-core";
const publicWritingPatchZipUrl = "/patches/ds90-public-writing-core/DS90_PUBLIC_WRITING_PATCH_v004.zip";

const patchPrinciples = [
  ["PATCH INDEX", "公開Patchを一覧する", "用途別の追加条件を、運用設計から参照できる公開Patchとして整理します。"],
  ["DERIVED", "本体Runtimeから派生する", "基礎Runtimeを作り直さず、用途別の条件を外側から重ねます。"],
  ["LATCH", "存在と起動を分ける", "資料や説明があるだけでは有効扱いにせず、どのPatchを読むかを明示します。"],
  ["POLICY", "能力上限を広げない", "Patchは権限や禁止事項を上書きせず、対象範囲と出力条件を狭く固定します。"],
] as const;

export const metadata: Metadata = {
  title: "Patch Extension｜AIエージェント運用設計",
  description: "AIエージェント運用設計で、基礎Runtimeを作り直さず用途別条件を外側に重ねる公開Patch一覧。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/patches") },
};

export default function PatchesPage() {
  return (
    <main className="detail-page">
      <section className="detail-hero">
        <div className="detail-hero-inner">
          <a className="detail-back" href="/">← AIエージェント運用設計</a>
          <p className="eyebrow">PATCH EXTENSION</p>
          <h1>用途別の条件を、<span>基礎Runtimeの外側に重ねる。</span></h1>
          <p className="lead">
            AIエージェント運用設計では、基礎Runtimeを作り直さず、用途別の追加条件をPatchとして重ねます。
            このページは、公開しているPatchと、その参照先をまとめる入口です。
          </p>
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">BOUNDARY</p>
        <h2>Patchは、権限を広げる部品ではありません。</h2>
        <p>
          Patchは用途を増やすための入口ですが、能力上限や禁止事項を上書きするものではありません。
          対象、出力形、停止条件、掲載先、タグ、検証範囲などを狭く固定し、基礎Runtimeの外側から重ねます。
        </p>
        <div className="detail-grid">
          {patchPrinciples.map(([label, title, body]) => (
            <article key={label}>
              <span>{label}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">PUBLISHED PATCH</p>
        <h2>公開文章用Patch</h2>
        <p>
          現在の公開説明対象は <code>DS90.PUBLIC_WRITING.CORE</code> です。
          非フィクション公開文章を扱うためのPatchで、note記事、タグ案、掲載先、座談境界などを扱います。
          4ファイル入りのZIPパッケージとしても公開しています。
        </p>
        <div className="destination-grid patch-destinations">
          <a href={publicWritingPatchUrl}>
            <span>DS90.PUBLIC_WRITING.CORE</span>
            <strong>公開文章Patch</strong>
            <small>公開文章を扱う条件、禁止事項、媒体境界</small>
          </a>
          <a href={publicWritingPatchZipUrl}>
            <span>PATCH ZIP</span>
            <strong>DS90_PUBLIC_WRITING_PATCH_v004.zip</strong>
            <small>README、条件本文、JSON条件、初期値テンプレート</small>
          </a>
        </div>
      </section>
    </main>
  );
}
