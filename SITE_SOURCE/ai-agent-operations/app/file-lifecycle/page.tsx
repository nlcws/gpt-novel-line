import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";

const lifecycleRules = [
  ["置く", "必要なファイルをProjectやチャットへ渡す。正式な棚、移管用の外箱、一時コピーを名前で分ける。"],
  ["読む", "存在、ファイル名、検索結果、過去の記憶を確認済みとして扱わない。必要な正本は今回の作業で実体を開く。"],
  ["捨てる", "寿命と世代が明示されたものだけを掃除する。未確認の新旧や用途を推測して消さない。"],
] as const;

const cleanerRules = [
  ["画像", "作成から72時間以上を削除候補にする。"],
  ["TMP_ ファイル", "Library上の実ファイル名が TMP_ で始まるファイルは、作成から30日以上を削除候補にする。"],
  ["棚ZIP", "同一Libraryフォルダ内の同一棚系列では、created_at が最新の1個だけをKEEPし、それ以前を旧世代候補にする。"],
  ["HOLD", "created_at が無い、最新が一意に決まらない、一覧が不完全など、判定に必要な根拠が欠ける場合は消さない。"],
] as const;

const shelfFamilies = ["000_C", "000_IC", "000_BC", "021_G", "022_B", "024_V", "028_H", "PKDB_VOLUME_*"] as const;

const namingRules = [
  ["通常名", "Projectへ継続して置く棚や、再利用する正式成果物に使う。"],
  ["TMP_", "チャット投入、移管、確認用コピーなど、一時的な運搬物に使う。中身の価値ではなく寿命を示す印。"],
  ["外箱だけTMP_", "移管ZIPなどの外側は TMP_ にしてよい。内部の正式棚名は変更しない。"],
] as const;

export const metadata: Metadata = {
  title: "File Lifecycle｜AIエージェント運用設計",
  description: "ChatGPT LibraryやProjectへ置いたファイルを、置く、読む、捨てる工程に分けて扱う長期運用ルール。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/file-lifecycle") },
};

export default function FileLifecyclePage() {
  return (
    <main className="detail-page">
      <section className="detail-hero">
        <div className="detail-hero-inner">
          <a className="detail-back" href="/">← AIエージェント運用設計</a>
          <p className="eyebrow">FILE LIFECYCLE</p>
          <h1>置く・読む・捨てるを、<span>別の工程として扱う。</span></h1>
          <p className="lead">
            長期運用では、ファイルがあること、AIが読んだこと、残すべきことを混ぜない。
            ProjectやLibraryへ置いた資料を腐らせないために、配置、実読、掃除の条件を分けます。
          </p>
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">BASE RULE</p>
        <h2>ファイル運用を三つに分ける。</h2>
        <p>
          Runtime、Patch、Project棚、移管用ZIP、生成画像、検証用ファイルは、同じ場所へ増えていきます。
          何を置いたか、何を読んだか、何を捨ててよいかを分けないと、確認していないものを根拠にしたり、必要な棚を消したりします。
        </p>
        <div className="detail-grid">
          {lifecycleRules.map(([title, body]) => (
            <article key={title}>
              <span>LIFECYCLE</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">READ BOUNDARY</p>
        <h2>Projectにあることと、今回読んだことは違う。</h2>
        <p>
          チャットへ渡したファイル、Projectへ常設したファイル、検索結果に出たファイル、以前どこかで読んだ記憶は、
          それぞれ別の状態です。長期運用では、必要な正本を今回の作業で実読してから判断します。
        </p>
        <table className="translation-table">
          <thead>
            <tr>
              <th>状態</th>
              <th>扱い</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>ファイルが存在する</td><td>参照候補。内容確認済みではない。</td></tr>
            <tr><td>ファイル名を認識した</td><td>入口確認。本文や内部条件を読んだ扱いにはしない。</td></tr>
            <tr><td>過去に似た資料を読んだ</td><td>記憶。現行正本の確認には使わない。</td></tr>
            <tr><td>今回、実体を開いた</td><td>その確認範囲だけを根拠にできる。</td></tr>
          </tbody>
        </table>
        <p className="state-note">
          <strong>境界：</strong>確認できないなら確認できないと言う。前提が足りないなら止まる。根拠がないなら作らない。
        </p>
      </section>

      <section className="detail-section">
        <p className="section-index">LIBRARY CLEANER</p>
        <h2>掃除は、雰囲気ではなく条件で行う。</h2>
        <p>
          CL10 / Library Cleaner は、ChatGPT Libraryに溜まる不要ファイルを、明示された寿命と世代ルールで判定する掃除用Runtimeです。
          Projectにあるか、新旧がそう見えるか、使い終わったように見えるかは削除条件にしません。
        </p>
        <div className="detail-grid">
          {cleanerRules.map(([title, body]) => (
            <article key={title}>
              <span>CL10</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <p className="section-index">SHELF ZIP</p>
        <h2>棚ZIPは、版番号ではなく投入時刻で旧世代を決める。</h2>
        <p>
          棚ZIPは、同じLibraryフォルダ内の同じ棚系列だけで比較します。
          Libraryが付けた <code>(1)</code> や <code>(2)</code>、棚名の <code>_vNNN</code> は系列比較時に正規化します。
          ただし <code>PKDB_VOLUME_0001</code> のVolume番号は系列名として保持します。
        </p>
        <div className="destination-grid patch-destinations">
          {shelfFamilies.map((family) => (
            <a key={family} href="#shelf-zip">
              <span>SHELF FAMILY</span>
              <strong>{family}</strong>
              <small>同一Libraryフォルダ内で created_at 最新1個をKEEP</small>
            </a>
          ))}
        </div>
        <p id="shelf-zip" className="state-note">
          <strong>HOLD条件：</strong>最新の <code>created_at</code> が同値で一意に決まらない場合、または必要な一覧・メタデータを確認できない場合は、modified_at や意味推測で決着しません。
        </p>
      </section>

      <section className="detail-section">
        <p className="section-index">NAMING</p>
        <h2>TMP_ は、価値ではなく寿命を示す。</h2>
        <p>
          <code>TMP_</code> は「不要な中身」という意味ではありません。
          起動、受け渡し、確認のために作った一時コピーだと分かるようにする寿命の印です。
        </p>
        <table className="translation-table">
          <thead>
            <tr>
              <th>名前</th>
              <th>使い分け</th>
            </tr>
          </thead>
          <tbody>
            {namingRules.map(([label, body]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="detail-section">
        <p className="section-index">RELATED ARTICLE</p>
        <h2>公開記事での説明。</h2>
        <p>
          この運用は、工房だよりで公開したLibrary掃除とマウント指示文の記事から逆輸入したものです。
          サイト側では、記事の会話形式ではなく、長期運用の仕様として整理しています。
        </p>
        <div className="destination-grid patch-destinations">
          <a href="https://note.com/gpt_novel_line">
            <span>NOTE</span>
            <strong>設計さんのnote</strong>
            <small>工房だより、Runtime解説、制作記録</small>
          </a>
        </div>
      </section>
    </main>
  );
}
