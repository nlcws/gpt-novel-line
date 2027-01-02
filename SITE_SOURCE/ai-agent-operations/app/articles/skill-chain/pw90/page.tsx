import { publicCanonical } from "../../../public-canonical";
import type { Metadata } from "next";
import record from "../../../../public/articles/pw90-skill-chain.json";

const origin = "https://ai-agent-operations.harmoniets.chatgpt.site";
export const metadata: Metadata = {
  title: "PW90を13のSkillシェルから読む | 複数Skill連鎖の実例",
  description: "執筆さんのSkill梱包版を分解し、依存・経路・権限・成果物・停止の境界を、実ファイルへ対応づける。",
  alternates: { canonical: publicCanonical("ai-agent-operations", "/articles/skill-chain/pw90") },
};

const roles: Record<string, string> = {
  ROUTER: "操作と執筆経路を選ぶ",
  S00_MOUNT_BOOT: "マウントと起動条件を確認",
  S01_NEW_EPISODE_FULL_BOOT: "話ごとに再起動・対象資料を読み直す",
  S02_STORY_PACK_ACCEPT: "執筆できる話パックを受領",
  S03_PREWRITE_CONDITION_BUILD: "条件台帳・場面計画・執筆前ゲート",
  S04_FULLBURN_BODY_WRITE_21C: "話パックから本文を執筆",
  S05_EXTERNAL_SECOND_DRAFT: "外部から渡された本文を二稿へ",
  S06_LIGHTWEIGHT_WRITE: "未解決の軽量経路。実執筆せず停止",
  S07_POSTTEXT_AUDIT: "条件の消費・薄さ・表示圧縮を監査",
  S08_FULL_CONVERGENCE_SWEEP: "収束・出力ゲートでSUCCESSを判定",
  S09_ARTIFACT_BUILD: "SUCCESS後に所定の成果物を梱包",
  S10_NEXT_EPISODE_BRIDGE: "次話への引継ぎ専用の橋を作る",
  S11_USER_DELIVERY_EXISTING_CONTRACT: "判定・本文を変えずに成果物を渡す",
};

export default function Pw90SkillChainCase() {
  return (
    <main className="detail-page article-page">
      <header className="detail-hero"><div className="detail-hero-inner">
        <a className="detail-back" href="/articles/skill-chain">← 複数Skill連鎖運用 最小要綱</a>
        <p className="section-index light">CASE STUDY / PW90 SKILL SHELF v001</p>
        <h1>執筆さんを、<br /><span>13のSkillシェルから読む。</span></h1>
        <p className="lead">「Skillをつなぐ」とは、どこへ仕事を渡し、誰に何を許し、どこで止めることなのか。執筆Runtimeの梱包構成を、要綱の具体例として見ていきます。</p>
      </div></header>

      <section className="detail-section">
        <h2>一つの本体と、13の入口</h2>
        <p>対象は <code>PW90_SKILL_SHELF_v001</code>。READMEが定めるのは、PW90 v004.23の挙動を変えず、Routerと内部工程S00〜S11を物理Skillシェルへ分けた保守棚です。処理本体を13個へ複製する構成ではありません。</p>
        <p>各シェルは同じRuntime IDとSHA-256に結び付き、実際に参照するファイル・関数、依存先、必要なゲート、権限を宣言します。本文を生成するのはホスト側のモデル、振る舞いの基準は結び付けられた本体です。</p>
        <div className="state-note"><strong>この資料から確認できる完成範囲：</strong> Skillシェルの梱包と宣言の対応です。指定されたv004.23本体は添付に含まれず、今回の確認では実行していません。別版への無言の置換は許可されていません。</div>
        <div className="article-table"><table><thead><tr><th>各Skillにあるファイル</th><th>何を示すか</th></tr></thead><tbody>
          <tr><td>SKILL.md / README.md</td><td>担当する仕事、実行時の約束、禁止事項</td></tr>
          <tr><td>SKILL_ID.json</td><td>Skillの識別、状態、本文・SUCCESSの権限</td></tr>
          <tr><td>RUNTIME_BINDING.json</td><td>本体のID・ハッシュ、接続先、依存先、必要なゲート</td></tr>
          <tr><td>AUTHORITY_MAP.json</td><td>本文生成、SUCCESS、成果物変更、経路変更、PKDB変更の可否</td></tr>
          <tr><td>DEPENDENCY_CONTRACT.md</td><td>必要な依存と、欠落・ハッシュ不一致時のSTOP</td></tr>
          <tr><td>SKILL_MANIFEST.json</td><td>残る6ファイルのサイズとSHA-256</td></tr>
        </tbody></table></div>
      </section>

      <section className="detail-section">
        <h2>Dependency・Route・Authorityを分けて読む</h2>
        <div className="detail-grid">
          <article><span>DEPENDENCY / 存在条件</span><h3>何が先に成立している必要があるか</h3><p>S01の依存先はS00。ところが執筆経路の配列はS01から始まります。依存宣言と経路配列は別の資料です。S00の成立を確認する責務が消えた、という意味にはなりません。</p></article>
          <article><span>ROUTE / 遷移</span><h3>入力に応じて、どの工程へ渡すか</h3><p>PACK_ONLYはS04の通常執筆へ。PACK_PLUS_BODY_TEXTはS05の外部本文二稿へ進みます。「依存先があるから全部実行する」という選び方ではありません。</p></article>
          <article><span>AUTHORITY / 許可</span><h3>呼べることと、決めてよいこと</h3><p>Routerは本文を生成できず、SUCCESSも出せません。S04とS05には本文生成権限がありますが、成功判定はS08だけです。</p></article>
          <article><span>BOUND CORE / 判定の根拠</span><h3>宣言を実装の保証にしない</h3><p>これらのJSONは境界の宣言です。宣言が本体でどう強制されるかを確かめるには、指定された本体と実行結果の確認が必要です。</p></article>
        </div>
      </section>

      <section className="detail-section">
        <h2>通常執筆と二稿は、本文工程で分岐する</h2>
        <p>梱包仕様にある2つの主要経路は、共通の受領・条件構築を通り、本文生成で分岐して、監査以降へ合流します。</p>
        <ol className="case-route">
          <li><strong>S01 → S02 → S03</strong><p>話ごとの初期確認、話パックの受領、条件台帳と場面計画を用意する。</p></li>
          <li><strong>S04 または S05</strong><p>話パックから書くならS04。話パックと既存本文が渡された二稿ならS05。PACK_ONLYに二稿の義務を足さない。</p></li>
          <li><strong>S07 → S08</strong><p>執筆後の監査と最終ゲート。監査失敗時は本文を隔離し、勝手に出力水準を落として成功扱いにしない。</p></li>
          <li><strong>S09 → S10 → S11</strong><p>所定の成果物へ梱包し、次話への橋を分離して、受理された本文と判定を変えずに渡す。</p></li>
        </ol>
        <p className="state-note">別に、保守専用のS00経路と、明示的な軽量経路があります。軽量経路のS06は <strong>BLOCKED_UNRESOLVED</strong>。呼び出されても、将来の明示契約で解決されるまではSTOPする構成です。</p>
      </section>

      <section className="detail-section">
        <h2>誰が書き、誰が成功を決めるのか</h2>
        <p>以下は各Skillの宣言値です。S09の成果物変更権限は梱包の担当として与えられ、SUCCESSの作成・修復権限を意味しません。全SkillでPKDB変更は禁止されています。</p>
        <div className="article-table"><table><thead><tr><th>担当</th><th>役割</th><th>本文生成</th><th>SUCCESS</th><th>成果物変更</th></tr></thead><tbody>
          {record.skills.map((s) => <tr key={s.SKILL_ID.skill_id}><th>{s.SKILL_ID.logical_skill_id === "ROUTER" ? "Router" : s.SKILL_ID.logical_skill_id.slice(0, 3)}</th><td>{roles[s.SKILL_ID.logical_skill_id]}</td><td>{s.AUTHORITY_MAP.can_generate_body ? "可" : "不可"}</td><td>{s.AUTHORITY_MAP.can_declare_success ? "可（唯一）" : "不可"}</td><td>{s.AUTHORITY_MAP.can_mutate_artifact ? "可" : "不可"}</td></tr>)}
        </tbody></table></div>
        <p>S08がSUCCESSを返した後も、梱包と引継ぎ、利用者への受け渡しは残っています。このPW90内のSUCCESSを、要綱が扱う外部公開・正本昇格の権限へ自動的に読み替えることはできません。</p>
      </section>

      <section className="detail-section">
        <h2>成果物と、次話への橋を混ぜない</h2>
        <p>S09が扱う成果物は、ファイル名行、目標字数または自己設定範囲、固定条件表の短縮形、本文、本文後LOGの5項目です。本文だけを出せば成功、という契約にはなっていません。</p>
        <p>S10の次話冒頭ブリッジは <code>HANDOFF_ONLY_NOT_CANON</code>。今回の本文量や条件消費へ算入せず、次話の話パックを読み直した結果がブリッジより優先されます。引継ぎ材料と作品正本を分ける具体例です。</p>
        <p>S11は受け渡し担当です。ここで本文、成果物、ゲート結果を書き換えたり、新しくSUCCESSを作ったりする権限はありません。</p>
      </section>

      <section className="detail-section">
        <h2>確認できたことと、残る検証</h2>
        <div className="article-table"><table><thead><tr><th>対象</th><th>今回の確認</th></tr></thead><tbody>
          <tr><td>外側ZIP・内包13 ZIPのCRC</td><td>すべて正常</td></tr>
          <tr><td>内包13 ZIPのSHA-256</td><td>同梱検査記録とすべて一致</td></tr>
          <tr><td>各manifestが指す計78ファイル</td><td>サイズ・SHA-256がすべて一致</td></tr>
          <tr><td>工程と権限の宣言</td><td>Router＋12工程、本文生成はS04/S05、SUCCESSはS08のみ</td></tr>
          <tr><td>指定された本体の実物・接続先関数</td><td>本体未同梱のため未確認</td></tr>
          <tr><td>本体とホストを結合した執筆・異常系試験</td><td>今回未実施</td></tr>
          <tr><td>要綱全体への適合</td><td>未判定。Run/Dispatchの追跡、状態保存、再開、実行上限などは本体・実行証拠の照合が必要</td></tr>
        </tbody></table></div>
        <p>同梱の分割検査はPASSを記録しています。その範囲と、執筆できること・連鎖が正しく停止すること・要綱全体へ適合することは別の確認です。</p>
        <p>この例で見えるのは、Skillの数ではなく、能力・依存・経路・権限・成果物・判定を別々に持たせる構造です。構成を読む教材として利用し、実行する際は指定本体と照合してください。</p>
        <p className="article-tools"><a href="/articles/pw90-skill-chain.json">構成・権限・接続先・検査範囲 JSON</a><a href="/articles/skill-chain">要綱の本文へ戻る</a><a href="/articles">記事・要綱の一覧</a></p>
        <p className="case-source">参照資料：TMP_PW90_SKILL_SHELF_v001.zip（2026-11-03実読）。このページは構造解説です。</p>
      </section>
    </main>
  );
}
