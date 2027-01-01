import Link from "next/link";

// 0000 public selection: stable-release-20261230.json; preserve internal package status.
// The separate 400 example remains a saved, verified combination.
const shelf = "https://runtime-public-archive.harmoniets.chatgpt.site";
const preservedFirstUseFiles = {
  design: `${shelf}/runtime-archive/downloads/400/DS90_v0405_RUNTIME_FINALIZED_v001.zip`,
  write: `${shelf}/runtime-archive/downloads/400/PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v004.zip`,
  project: `${shelf}/runtime-archive/downloads/400/DB_PROJECT_ZERO_START_MOUNT_v001.zip`,
};
export const firstUseFiles = {
  design: `${shelf}/runtime-archive/downloads/0000/TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001.zip`,
  write: `${shelf}/runtime-archive/downloads/0000/TMP_PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009.zip`,
  project: `${shelf}/runtime-archive/downloads/0000/TMP_DS90_BL90_ZERO_START_ASSEMBLY_INPUT_v002.zip`,
  revise: `${shelf}/runtime-archive/downloads/0000/TMP_TS90_v002_13_EDITORIAL_WORKBENCH.zip`,
  free: `${shelf}/runtime-archive/downloads/0000/TMP_NW22_v002_6_NLCORE_SHORT_STORY_CANDIDATE_GATE_LOCKED_CLEANED.zip`,
};
export default function QuickStart() {
  return (
    <section id="quick-start" className="page-shell quick-start" aria-labelledby="quick-start-title">
      <h2 id="quick-start-title">はじめてGPT小説執筆ラインを使う人へ</h2>
      <p className="quick-start-lead">Runtimeを全部読む必要はありません。<br />まず一話を書き始めることを優先してください。</p>
      <nav className="quick-start-choices" aria-label="はじめて使う人の3択">
        <a className="quick-start-choice-primary" href="#new-story"><strong>A. 新しい小説をゼロから始めたい</strong><span>現行配布・施工案内を見る</span></a>
        <Link href="/start#existing-work"><strong>B. 既存の小説・設定・本文を移行したい</strong></Link>
        <Link href="/how-it-works"><strong>C. Runtimeの仕組みそのものを読みたい</strong></Link>
      </nav>

      <div id="quick-start-files" className="quick-start-materials">
        <h3>現在の配布版｜0000 安定版</h3>
        <p className="quick-start-note">2026年12月30日 選定版・2027年1月1日 TS90追加。以下は<a href={`${shelf}/stable-release-20261230.json`}>公開棚の配布一覧・SHA-256</a>と一致する版です。選定は内部の候補・beta・HOLDを正式採用へ昇格させるものではありません。</p>
        <div className="quick-start-downloads">
          <a href={firstUseFiles.design}><strong>DS90｜設計さん</strong><span>v0447・配布revision v001 / 本体・内部候補</span></a>
          <a href={firstUseFiles.write}><strong>PW90｜執筆さん</strong><span>v004.28・配布revision v009 / 本体・beta</span></a>
          <a href={firstUseFiles.project}><strong>新作Project初期施工入力</strong><span>DS90 / BL90 共用 v002 / 完成マウントではない</span></a>
          <a href={firstUseFiles.revise}><strong>TS90｜修正刃さま</strong><span>v002.13 / 統括文芸編集・ホスト実務接続</span></a>
          <a href={firstUseFiles.free}><strong>NW22｜野良ちゃん</strong><span>v002.6 / 正規ライン外の自由試作</span></a>
        </div>
        <p>TS90 v002.13の配布追加はv003への昇格や作品正本の変更を意味しません。MT00・SP00・エーアは初期施工入力の共通Cに含まれ、今回の新規単体配布ではありません。</p>
        <p><a href={shelf+"/#current-downloads"}>現行配布棚で最新版を確認</a></p>
      </div>

      <div id="new-story" className="quick-start-path">
        <h3>0000版で新しいProjectを始める｜5 STEP</h3>
        <p>以下はv002初期施工入力の原文に沿った案内です。実Projectでの採用・Host起動・実話パック連鎖は未検証のため、施工・受領ゲートを省略しないでください。既存Projectへの上書きは行いません。</p>
        <ol className="quick-start-steps">
          <li><span>STEP 1</span><div><strong>新しい作品用Projectを用意する</strong><p>ChatGPTで作品専用の新しいProjectを作り、実Project IDを確認します。</p></div></li>
          <li><span>STEP 2</span><div><strong>エーアで初期施工する</strong><p><a href={firstUseFiles.project}>初期施工入力v002</a>を展開し、00_READ_FIRST.mdを実読します。INITIAL_SHELVESの6棚（000_C.zip、021_G_v001.zip、022_B_v001.zip、024_V_v001.zip、028_H_v001.zip、PKDB_VOLUME_0001.zip）を施工入力として確認し、エーアの現行手順でDS90用Gゲートと検索Manifestを生成・照合・採用してから初回梱包します。外側ZIP、未施工G、BL90参考棚をそのままProjectへ登録しないでください。</p></div></li>
          <li><span>STEP 3</span><div><strong>DS90｜設計さんで設計する</strong><p>施工済みのProjectを確認してから<a href={firstUseFiles.design}>DS90 v0447</a>を設計用チャットに添付します。<a href="#first-message">下の開始文</a>と作品の種を渡し、設計条件を整え、SP00｜ナルの工程でZIP話パックを切り出します。BOOT_READYだけをProject連携確認済みとみなさないでください。</p></div></li>
          <li><span>STEP 4</span><div><strong>PW90｜執筆さんにZIP話パックを渡す</strong><p>別の執筆用チャットに<a href={firstUseFiles.write}>PW90 v004.28・配布revision v009</a>とZIP話パックを添付し、実体の受領・起動条件を確認してから執筆を依頼します。</p></div></li>
          <li><span>STEP 5</span><div><strong>本文と本文後LOGを確認する</strong><p>採用は人間が決めます。文章を整える場合は、<a href={firstUseFiles.revise}>TS90 v002.13</a>の現在の契約・受領条件を確認し、本文TXTと守る条件・修正範囲を渡します。過去版セッションは元版で継続します。</p></div></li>
        </ol>
      </div>

      <div id="first-message" className="quick-start-message">
        <h3>施工済みProjectでDS90へ最初に渡す文</h3>
        <p>記入欄を自分の作品に合わせて書き換えてください。</p>
        <pre><code>{`新しい小説を作りたいです。添付DS90のSTART_HEREと読順、Projectの現行共通C・Gゲート・採用済み施工状態を確認してください。Runtime起動とProject側の動作確認を分け、必要な情報が不足する場合は不足箇所を示してください。
作品の種：［書きたい題材・人物・場面］
守りたい条件：［ある場合だけ記入。なければ「未定」］
条件が固まったら、ナルの現行工程で一話目のZIP話パックを切り出すところまで案内してください。`}</code></pre>
        <p>この文は案内用の例です。実際のSTOP / PASSは各Runtimeが必要な資料から判定します。</p>
      </div>

      <details id="legacy-quick-start" className="portal-index-details quick-start-materials">
        <summary>保存版400番台｜旧Quick Start・画像付きの導入例</summary>
        <p>旧版の手順と互換性確認に残す過去の組み合わせです。上の0000版とは混ぜないでください。</p>
        <div className="quick-start-downloads">
          <a href={preservedFirstUseFiles.design}><strong>DS90｜保存版</strong><span>v0405</span></a>
          <a href={preservedFirstUseFiles.write}><strong>PW90｜保存版</strong><span>v004.28・配布revision v004 / beta</span></a>
          <a href={preservedFirstUseFiles.project}><strong>旧新作Project初回配置一式</strong><span>DB_PROJECT_ZERO_START_MOUNT v001</span></a>
        </div>
        <p>旧セットの手順は<a href="https://note.com/gpt_novel_line/n/n492c865a02d6?app_launch=false">画像付きの開始手順をnoteで見る</a>から参照できます。旧記事内の版番号・配布revisionを現行とみなさないでください。</p>
      </details>

      <div className="quick-start-later">
        <h3>必要になってから追加</h3>
        <p><Link href="/start#revise">TS90｜修正刃さま：本文の修正・検査</Link> ／ <Link href="/start#free-write">NW22｜野良ちゃん：正規ライン外の自由試作</Link></p>
        <p>Runtimeの全設計思想や全ファイルを理解してから始める必要はありません。現在の版と必要条件を確認し、まず一話を完成させ、必要になった段階で詳細Runtimeへ進んでください。</p>
        <nav className="inline-links" aria-label="一話を書いた後の詳しい案内">
          <Link href="/start#existing-work">既存作品の移行</Link>
          <Link href="/how-it-works">Runtimeを詳しく読む</Link>
          <Link href="https://ai-agent-operations.harmoniets.chatgpt.site/terms">Role / Authority / Source of Truth / State / Handoff / Validationを理解する</Link>
          <a href={`${shelf}/START_HERE_ONLINE_RUNTIME.txt`}>公開Runtimeファイルを見る</a>
        </nav>
      </div>
    </section>
  );
}
