import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "継続運用基盤｜AIエージェント運用設計",
  description: "Projectの現在状態、担当、権限、監査を分離し、差分ではなく再開可能な全状態として次の環境へ移す運用基盤。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/continuity-infrastructure") },
};

export default function ContinuityInfrastructure() {
  return (
    <main className="detail-page">
      <section className="detail-hero">
        <div className="detail-hero-inner">
          <a className="detail-back" href="/">← AIエージェント運用設計</a>
          <p className="eyebrow">CONTINUITY INFRASTRUCTURE</p>
          <h1>Projectの現在地を残し、<span>環境ごと引き継ぐ。</span></h1>
          <p className="lead">長期運用では、担当AIの能力だけでなく、現在状態、権限、履歴、参照関係を次の環境でも再開できる形に保つ必要があります。</p>
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">PROJECT CONTROL STATE</p>
        <h2>制御状態と、業務データを分ける。</h2>
        <p>Projectの現在地を一つの巨大な資料へ埋め込まず、継続に必要な制御情報として分離します。</p>
        <div className="detail-grid">
          <article><span>CURRENT STATE</span><h3>現在地</h3><p>どの工程にいて、何が採用済みで、何が未完了か。</p></article>
          <article><span>RESPONSIBILITY</span><h3>担当</h3><p>どのRuntimeが常駐し、誰が次の処理を受け持つか。</p></article>
          <article><span>AUTHORITY</span><h3>権限</h3><p>通常更新、保守、移管、復旧を誰へ委譲したか。</p></article>
          <article><span>AUDIT</span><h3>監査</h3><p>何を読み、何を変更し、どう確認したか。</p></article>
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">FULL STATE TRANSFER</p>
        <h2>差分ではなく、再開できる全体を移す。</h2>
        <div className="detail-grid">
          <article><span>01 / READ ALL</span><h3>全体を読む</h3><p>変更した場所だけでなく、未変更の状態と参照関係も確認します。</p></article>
          <article><span>02 / CLASSIFY</span><h3>扱いを決める</h3><p>現行、保留、旧版、移管対象外を分けます。</p></article>
          <article><span>03 / REBIND</span><h3>接続を更新する</h3><p>制御状態、担当、参照先を移管先へ結び直します。</p></article>
          <article><span>04 / VALIDATE</span><h3>再検証する</h3><p>次の環境で読み直し、完全な状態として再開できることを確認します。</p></article>
        </div>
        <p className="state-note"><strong>完了条件：</strong>patch、diff、変更ファイルだけでは移管完了としません。次の環境でそのまま再開できる完全なProject状態を成果物とします。</p>
      </section>

      <section className="detail-section">
        <p className="section-index">PUBLIC IMPLEMENTATION MAP</p>
        <h2>公開実装での呼び方。</h2>
        <table className="translation-table">
          <thead><tr><th>用途</th><th>Project制御状態</th><th>状態移管</th></tr></thead>
          <tbody>
            <tr><td>小説制作</td><td><code>000_C</code></td><td><code>MT00 / ヌル</code></td></tr>
            <tr><td>画像制作</td><td><code>000_IC</code> / <code>011_G</code> / <code>012_CA</code></td><td><code>019_*</code>必要時 / 採用後<code>012_CA</code>へcommit</td></tr>
            <tr><td>業務整理</td><td><code>000_BC</code></td><td><code>MT00 / ヌル</code></td></tr>
          </tbody>
        </table>
        <p className="state-note">三つの制御状態は用途別で、同一物ではありません。業務向けCandidateでは、<a href="https://business-librarian-runtime.harmoniets.chatgpt.site/downloads/PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003.json">PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003</a> を標準Project内の権限定義として使います。</p>
      </section>
    </main>
  );
}
