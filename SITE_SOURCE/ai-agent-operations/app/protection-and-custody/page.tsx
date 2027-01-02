import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "保護・保全サービス｜AIエージェント運用設計",
  description: "重要な対象だけを明示権限、段階更新、完全性検査、復旧可能な状態で守る保護・保管・受付・搬送の設計。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/protection-and-custody") },
};

export default function ProtectionAndCustody() {
  return (
    <main className="detail-page">
      <section className="detail-hero">
        <div className="detail-hero-inner">
          <a className="detail-back" href="/">← AIエージェント運用設計</a>
          <p className="eyebrow">PROTECTION &amp; CUSTODY</p>
          <h1>全部を重く守らず、<span>壊れると困る場所を守る。</span></h1>
          <p className="lead">日常の作業データと、高い完全性が必要な対象を同じ強さで扱わず、保護、受付、保管、搬送の役割を組み合わせます。</p>
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">SERVICE MODEL</p>
        <h2>一つの金庫ではなく、役割の組み合わせ。</h2>
        <div className="detail-grid">
          <article><span>PROTECTION &amp; RECOVERY</span><h3>警備と復旧</h3><p>明示権限、段階更新、完全性検査、Last Known Goodからの復旧を担います。</p></article>
          <article><span>CUSTODY</span><h3>保管</h3><p>特定の棚や持ち運ぶ一式を、通常の作業領域から分けて保護します。</p></article>
          <article><span>SERVICE DESK</span><h3>受付</h3><p>そのProjectの担当Runtimeが、目的と権限を確認して保護サービスへ渡します。</p></article>
          <article><span>SECURE TRANSPORT</span><h3>安全な搬送</h3><p>提出先仕様に合わせた専用梱包を組み合わせ、保護された一式として運びます。</p></article>
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">IMPLEMENTATION MAP</p>
        <h2>公開実装での対応。</h2>
        <table className="translation-table">
          <thead><tr><th>一般的な役割</th><th>公開実装での呼び方</th></tr></thead>
          <tbody>
            <tr><td>保護・完全性検査・復旧</td><td><code>Vault Runtime / 豆金庫</code></td></tr>
            <tr><td>選択した棚へ保護を適用</td><td>貸金庫としての利用</td></tr>
            <tr><td>目的・対象・権限の受付</td><td>そのProjectの担当Runtime</td></tr>
            <tr><td>提出先専用の加工・梱包</td><td><code>Nal / ナル</code>系の梱包担当</td></tr>
          </tbody>
        </table>
        <p className="state-note"><strong>現在地：</strong>Vault Runtime v002は独立Runtimeとして存在しますが、小説・画像・業務Projectへ標準搭載されてはいません。Vaultと梱包担当を組み合わせた「護送」構成も、統合済み・検証済みとは扱いません。</p>
      </section>

      <section className="detail-section">
        <p className="section-index">BOUNDARY</p>
        <h2>完全移管と、安全な搬送は別です。</h2>
        <p>完全移管は、Project全体を次の環境で再開できる状態へする処理です。安全な搬送は、指定対象を権限・完全性・受領形式まで含めて保護しながら運ぶ処理です。必要な保証が違うため、同じものとして扱いません。</p>
        <p className="state-note"><a href="https://business-librarian-runtime.harmoniets.chatgpt.site/downloads/VAULT_RUNTIME_v002.zip">Vault Runtime v002をダウンロード →</a></p>
      </section>
    </main>
  );
}
