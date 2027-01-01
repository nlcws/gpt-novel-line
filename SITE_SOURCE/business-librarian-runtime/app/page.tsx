import SharedMobileMenu from "./shared-mobile-menu";


const downloads = {
  zeroStart: "/downloads/BL90_ZERO_START_MOUNT_v004_CANDIDATE.zip",
  mount: "/downloads/BL90_REFERENCE_DEMO_COMPLETE_MOUNT_v002_CANDIDATE.zip",
  runtime: "/downloads/BL90_v004_BUSINESS_LIBRARIAN_RUNTIME_CANDIDATE.zip",
  control: "/downloads/000_BC.zip",
  transfer: "/downloads/MT00_v001_BC_TRANSFER_RUNTIME_CANDIDATE.zip",
  authority: "/downloads/PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003.json",
  vault: "/downloads/VAULT_RUNTIME_v002.zip",
};

const flow = [
  "目的を確認する",
  "タグ・検索語から候補を出す",
  "候補の適用条件を比較する",
  "使用する正式な参照元を実読する",
  "確認済み・未確認・保留・変更待ち・旧版を分離する",
  "用途に合うテンプレートを選ぶ",
  "必要な情報だけ整理する",
  "不足があれば止まる",
  "完成条件を満たせば出力する",
];

const projectParts = [
  ["000_BC", "現在状態・担当・権限・移管・監査の制御"],
  ["021_G", "検索・候補選択・参照の規則"],
  ["022_B", "テンプレート・固定定義"],
  ["024_V", "現行・作業中の業務データ"],
  ["028_H", "保留・旧版・変更待ちの分離"],
  ["PKDB", "索引と実体への参照先"],
  ["BL90", "検索・確認・整理・テンプレート適用"],
  ["MT00", "全棚を含む完全移管と再開支援"],
];

const hashes = [
  ["ゼロスタート v004", "c5a0577867c8e06f9f97aaf3e532beb5b056185a8c9270adebbec17e784ad08f"],
  ["Reference Demo v002", "8dec90dbef480f0d249156a9c90af08c17558f344785fad725943761df1d7c3f"],
  ["BL90 v004", "539da6f2a637f26797b06402a79042ef4eca6803ce9cb4c9f8ddeb4b4d08a945"],
  ["000_BC", "69d515e65892fba7b18cb8fe4e195bb27c90a6234d312ba2e433cb99189ab55a"],
  ["MT00", "51005d372b00a913ab3967e26ac1e0482b1e674fe455821c536b922417436193"],
  ["権限プロファイル", "4621777013f97a26130f8873d9882dad9b2c8ce558e4ca058ce6614957513688"],
  ["Vault v002", "8ca75055bd321986161a4a8cfbca256d007fcb23d4e63ea936629546de60046b"],
];

export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "司書さん / BL90",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Chat-based AI environment",
    description:
      "企業・チームの既存業務情報を検索・確認し、状態を分離し、テンプレートで整理する業務運用Runtimeの試作実装。",
    isAccessibleForFree: true,
    url: "https://business-librarian-runtime.harmoniets.chatgpt.site/",
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context": "https://schema.org", "@type": "WebSite", "name": "司書さん / BL90", "url": "https://business-librarian-runtime.harmoniets.chatgpt.site/", "inLanguage": "ja"}) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <header className="site-header shared-local-header">
        <a className="wordmark" href="#top" aria-label="司書さん BL90 ページ先頭へ">
          <strong>司書さん</strong>
          <span>BUSINESS LIBRARIAN RUNTIME</span>
        </a>
        <nav aria-label="主要ナビゲーション">
          <a href="#role">役割</a>
          <a href="#project">標準構成</a>
          <a href="#status">現在地</a>
          <a className="nav-download" href="#downloads">配布物</a>
        </nav>
      <SharedMobileMenu links={[["役割", "#role"], ["標準構成", "#project"], ["現在地", "#status"], ["配布物", "#downloads"]]}/></header>

      <section className="hero" id="top">
        <div className="hero-main">
          <p className="eyebrow"><span className="dot" /> チームの情報整理 / BUSINESS LIBRARIAN</p>
          <h1>司書さん <span>/ BL90</span></h1>
          <p className="hero-tagline">必要な情報を、<br />使える形に。</p>
          <p className="hero-lead">
            企業・チームに既にある業務情報を探し、正式な参照元を確認し、
            状態を分け、目的に合う形へ整理する業務運用Runtime。
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#role">どんな仕事ができる？ <span aria-hidden="true">↓</span></a>
            <a className="button secondary" href="#distribution">配布物と版を確認する <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <figure className="hero-figure">
          <svg viewBox="0 0 440 340" role="img" aria-labelledby="office-title">
            <title id="office-title">書棚から必要な資料を探し、書類の内容を確認して分類するイメージ</title>
            <rect x="16" y="14" width="408" height="312" rx="28" fill="#e7e5d9"/>
            <rect x="36" y="41" width="176" height="216" rx="8" fill="#fffdf7" stroke="#3e5149" strokeWidth="2"/>
            <path d="M36 133H212M36 227H212" stroke="#3e5149" strokeWidth="4"/>
            <rect x="49" y="54" width="29" height="77" rx="3" fill="#a64a35"/><rect x="81" y="64" width="24" height="67" rx="3" fill="#6d8271"/><rect x="110" y="50" width="34" height="81" rx="3" fill="#e5c588"/><path d="m152 61 26-5 15 75h-27z" fill="#718b9a"/>
            <path d="M55 72h16M87 82h11M117 67h20" stroke="#fffdf7" strokeWidth="3" strokeLinecap="round"/>
            <rect x="50" y="151" width="67" height="62" rx="3" fill="#b6c6b4"/><rect x="128" y="151" width="67" height="62" rx="3" fill="#d4a08d"/>
            <rect x="66" y="163" width="35" height="14" rx="2" fill="#fffdf7"/><rect x="144" y="163" width="35" height="14" rx="2" fill="#fffdf7"/>
            <path d="M77 170h13M155 170h13" stroke="#54665a" strokeWidth="3" strokeLinecap="round"/>
            <path d="M226 84h87l18 21h65v132H226z" fill="#cfaa6b" stroke="#80653a" strokeWidth="2"/>
            <rect x="240" y="53" width="126" height="154" rx="6" transform="rotate(5 303 130)" fill="#fffdf7" stroke="#65776c" strokeWidth="2"/>
            <path d="m260 79 69 6m-70 8 80 7m-85 10 49 4" stroke="#a6b4a9" strokeWidth="4" strokeLinecap="round"/>
            <rect x="265" y="125" width="69" height="25" rx="3" transform="rotate(5 300 137)" fill="#e0eee0"/><path d="m274 136 5 6 11-11" fill="none" stroke="#486958" strokeWidth="3"/>
            <path d="M220 161h182v89H220z" fill="#e6c58c" stroke="#80653a" strokeWidth="2" strokeLinejoin="round"/>
            <circle cx="333" cy="172" r="34" fill="#f5f0e5" fillOpacity=".7" stroke="#3e5149" strokeWidth="6"/><path d="m358 198 31 32" stroke="#3e5149" strokeWidth="11" strokeLinecap="round"/>
            <rect x="28" y="256" width="384" height="10" rx="5" fill="#5b6a5c"/>
            <path d="M80 266v36M364 266v36" stroke="#5b6a5c" strokeWidth="12" strokeLinecap="round"/>
            <rect x="118" y="282" width="203" height="27" rx="13.5" fill="#fffdf7"/><text x="219.5" y="300" fontSize="13" fontWeight="700" textAnchor="middle" fill="#3e5149">SEARCH · CHECK · ORGANIZE</text>
          </svg>
          <figcaption>既存の資料を探す → 実体を確認する → 状態を分ける</figcaption>
        </figure>
      </section>

      <section className="distribution-notice" id="distribution" aria-label="現在の配布先">
        <div className="distribution-current">
          <p className="mini-label">CURRENT DISTRIBUTION / 現行の配布先</p>
          <h2>0000 年末安定版（2026-12-30）</h2>
          <p>BL90 v008は<strong>接続候補</strong>の本体です。従来の独立業務Project v004セットとは別構成。DS90/BL90初期施工入力は小説Project用であり完成業務マウントではありません。</p>
          <nav aria-label="年末安定版の業務配布"><a href="https://runtime-public-archive.harmoniets.chatgpt.site/runtime-archive/downloads/0000/TMP_BL90_v008_RESOURCE_CLIENT_CANDIDATE.zip">BL90 v008 CANDIDATE</a><a href="https://runtime-public-archive.harmoniets.chatgpt.site/runtime-archive/downloads/0000/TMP_VAULT_RUNTIME_v002_CANDIDATE.zip">Vault v002 CANDIDATE</a><a href="https://runtime-public-archive.harmoniets.chatgpt.site/#current-downloads">公開棚・版とchecksum →</a></nav>
        </div>
        <aside className="quick-start" aria-labelledby="quick-start-title">
          <p className="mini-label">PRESERVED / 旧配布</p>
          <h2 id="quick-start-title">空のProjectから始める</h2>
          <p>標準6棚、BL90、MT00、権限プロファイルを含むゼロスタートです。業務データとProject固有テンプレートは入っていません。</p>
          <div className="status-row" aria-label="公開状態">
            <span>旧配布 BL90 v004</span><span>CANDIDATE</span><span>OPEN USE</span>
          </div>
          <a className="button secondary" href={downloads.zeroStart} download>ゼロスタート一式をDL</a>
          <small>ZIP / 36.2 KiB / v004 Candidate</small>
        </aside>
      </section>

      <section className="band intro" id="role">
        <div className="section-heading">
          <p>01 / できる仕事</p>
          <h2>探す。確認する。分ける。整理する。</h2>
        </div>
        <div className="use-cases" aria-label="対象となる業務の例">
          {["月報・比較表", "引継ぎ・業務手順", "申請資料・棚卸し"].map((label, index) => (
            <div key={label}><span aria-hidden="true">{["▤", "⇄", "✓"][index]}</span><strong>{label}</strong></div>
          ))}
        </div>
        <div className="two-column">
          <div className="lead-copy">
            <p>
              BL90は、月報、比較表、引継ぎ、手順、申請資料、棚卸しなど、
              企業・チームの既存情報を使う業務を対象にします。ユーザーの目的を確認し、
              必要な資料を検索し、候補を比較し、確認済みの情報だけを使って整理します。
            </p>
            <p>
              不足している情報は勝手に補完せず、未確認・保留・変更待ち・旧版を分離します。
              専門判断や創作判断が必要になった場合だけ、その分野の担当へ渡します。
            </p>
          </div>
          <div className="boundary-note">
            <strong>BOUNDARY</strong>
            <p>社内やチームに既に存在する情報を、間違えずに探し、選び、必要な業務成果物へ通す。</p>
            <p>万能AIや、全業務の自動化を目標にした仕組みではありません。</p>
          </div>
        </div>
      </section>

      <section className="band flow-section">
        <div className="section-heading">
          <p>02 / 仕事の流れ</p>
          <h2>候補は検索で絞り、採用は実体を読んで決める。</h2>
        </div>
        <ol className="flow-list">
          {flow.map((step, index) => (
            <li key={step}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{step}</strong>
            </li>
          ))}
        </ol>
        <div className="state-tray" aria-label="分けて扱う情報の状態">
          {["確認済み", "未確認", "保留", "変更待ち", "旧版"].map((state, index) => <span key={state} className={index === 0 ? "confirmed" : ""}>{state}</span>)}
        </div>
        <p className="caption">
          タグは答えを直接決めるものではなく、候補を減らすために使います。
        </p>
      </section>

      <section className="band template-section">
        <div className="section-heading">
          <p>03 / 何を用意する？</p>
          <h2>能力を増やすのではなく、テンプレートを増やす。</h2>
        </div>
        <p className="section-intro">
          月次報告、比較表、引継ぎ、業務手順、申請資料、棚卸し。用途の違いは主に、
          次の4定義を持つテンプレートへ載せます。
        </p>
        <div className="definition-grid">
          <article><span>01</span><h3>PULL</h3><p>何を探し、どの情報を使い、何を除外するか。</p></article>
          <article><span>02</span><h3>COMPOSE</h3><p>確認済み情報をどう並べ、比較し、まとめ、変換するか。</p></article>
          <article><span>03</span><h3>OUTPUT</h3><p>何を最終成果物とし、どの形なら完成とするか。</p></article>
          <article><span>04</span><h3>UPDATE</h3><p>更新項目、履歴、必要な権限、更新後の確認方法。</p></article>
        </div>
      </section>

      <section className="band project-section" id="project">
        <div className="section-heading light">
          <p>04 / 標準構成</p>
          <h2>標準棚と常駐ヌルまで含めて、ひとつのProject。</h2>
        </div>
        <p className="section-intro light-copy">
          BL90系Projectは、情報の置き場、制御、索引、完全移管までを標準構成として扱います。
          棚とMT00は任意の追加機能ではありません。
        </p>
        <div className="project-grid" role="list" aria-label="BL90系Projectの標準構成">
          {projectParts.map(([id, description]) => (
            <div role="listitem" key={id}>
              <code>{id}</code>
              <span>{description}</span>
            </div>
          ))}
        </div>

        <div className="authority-grid">
          <article>
            <p className="mini-label">AUTHORITY</p>
            <h3>通常更新とProject保守を分ける。</h3>
            <p>
              <code>PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003</code> は、
              通常業務の更新を明示委譲に限定し、保守・移管・復旧ではMT00と
              緊急支援役BL90の保守資格を維持します。
            </p>
            <p>保守資格でも、業務内容の無断変更や自己権限の拡張はできません。</p>
          </article>
          <article>
            <p className="mini-label">MT00 / ヌル</p>
            <h3>Projectを差分ではなく丸ごと移す。</h3>
            <p>
              現在の全棚を読み、制御棚とbindingを更新し、未変更棚も含めた完全な移管物を作り、
              移管先で再検証します。
            </p>
            <p>patch、diff、変更ファイルだけを移管完了物として扱いません。</p>
          </article>
        </div>
      </section>

      <section className="band status-section" id="status">
        <div className="status-score">
          <strong>9</strong>
          <span>PASS</span>
          <small>0 HOLD / 0 FAIL</small>
        </div>
        <div>
          <div className="section-heading">
            <p>05 / 検証と現在地</p>
          <h2>統合試験の基準を保ち、v004で棚分類まで拡張。</h2>
          </div>
          <p className="section-intro">
            v002では複数テンプレート候補からの選択、HOLDの非採用、CURRENT / SUPERSEDEDの分離、
            PENDING_CHANGEの維持、不足時のSTOP、明示権限下の更新、旧版履歴化、
            更新後readback、Project状態の完全移管を確認しました。この旧配布v004では、登録時のタグ付与と
            棚役割の分類を追加しています。
          </p>
          <p className="test-note">
            9 PASSはBL90 v002時点の制作者による統合試験記録です。v004全体の第三者認証を意味せず、第三者による独立認証ではありません。
          </p>
        </div>
      </section>

      <section className="band extension-section">
        <div className="section-heading">
          <p>06 / 拡張の余地</p>
          <h2>必要な穴が見えた時にだけ、後から当て込む。</h2>
        </div>
        <div className="extension-grid">
          <article>
            <span className="state">NOT IMPLEMENTED / NOT INSTALLED</span>
            <h3>Nal / ナル</h3>
            <p>
              厳密なschema、複数ファイル、専用PACK、外部システム固有形式が必要になった場合に、
              BL90が確認・整理した材料を提出先の形式へ加工して梱包する拡張余地です。
            </p>
          </article>
          <article>
            <span className="state">INDEPENDENT RELEASE / OPTIONAL</span>
            <h3>Vault Runtime / 豆金庫</h3>
            <p>
              権限・承認・復旧規則など、壊れると困る一部だけを保護する独立Runtimeです。
              BL90固有機能でも、標準搭載でもありません。
            </p>
            <a href={downloads.vault} download>Vault v002をDL</a>
          </article>
        </div>
      </section>

      <section className="band download-section" id="downloads">
        <div className="section-heading light">
          <p>07 / 保存版ダウンロード</p>
          <h2>旧配布 v004 を試すための実物。</h2>
        </div>
        <div className="download-grid">
          <article className="download-card featured">
            <p>START HERE / ZERO START</p>
            <h3>BL90 ゼロスタート v004</h3>
            <span>標準6棚 + BL90 + MT00 + 権限プロファイル</span>
            <small>業務データ0件 / テンプレート0件 / PKDB 0件</small>
            <a href={downloads.zeroStart} download>ZIPをダウンロード</a>
          </article>
          <article className="download-card">
            <p>WORKING EXAMPLE / FICTIONAL DATA</p>
            <h3>Reference Demo v002</h3>
            <span>架空の業務データとテンプレートを含む完全マウント</span>
            <small>空の初期Projectではありません。</small>
            <a href={downloads.mount} download>ZIPをダウンロード</a>
          </article>
          <article className="download-card">
            <p>RUNTIME</p>
            <h3>BL90 v004 Candidate</h3>
            <span>司書さんRuntime本体</span>
            <a href={downloads.runtime} download>ZIPをダウンロード</a>
          </article>
          <article className="download-card">
            <p>PROJECT CONTROL</p>
            <h3>000_BC</h3>
            <span>BL90 v004とMT00、権限プロファイルを含む業務Project専用の制御状態</span>
            <a href={downloads.control} download>ZIPをダウンロード</a>
          </article>
          <article className="download-card">
            <p>TRANSFER RUNTIME</p>
            <h3>MT00 v001 Candidate</h3>
            <span>完全移管・再開支援Runtime</span>
            <a href={downloads.transfer} download>ZIPをダウンロード</a>
          </article>
          <article className="download-card">
            <p>AUTHORITY PROFILE</p>
            <h3>Maintenance Authority v003</h3>
            <span>通常更新とProject保守の権限定義</span>
            <a href={downloads.authority} download>JSONをダウンロード</a>
          </article>
        </div>

        <details className="hashes">
          <summary>SHA-256 checksums</summary>
          <div>
            {hashes.map(([name, hash]) => (
              <p key={name}><strong>{name}</strong><code>{hash}</code></p>
            ))}
          </div>
        </details>
      </section>


    </main>
  );
}
