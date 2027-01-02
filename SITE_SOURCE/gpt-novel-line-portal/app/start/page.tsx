import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";
import Link from "next/link";
import { firstUseFiles } from "../components/quick-start";

const runtimeUrl = "https://runtime-public-archive.harmoniets.chatgpt.site";

export const metadata: Metadata = {
  title: "使う | GPT小説執筆ライン",
  description: "やりたい小説制作の作業から、使うRuntimeを選ぶ入口。",
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/start") },
};

const tasks = [
  {
    id: "design",
    title: "物語の設計を固める",
    runtime: "DS90 / 設計さん",
    purpose: "設定、構成、固定条件、現在地を整理し、執筆へ渡せる形にします。",
    when: "新作を組み立てるとき、既存作の次の話を決めるとき。",
    input: "作品の素材、現在の本文、決めたいこと。",
    output: "設計結果、話カード、執筆へ渡す条件。",
  },
  {
    id: "story-pack",
    title: "執筆用の話パックを作る",
    runtime: "SP00 / ナル",
    purpose: "大きな設計棚から、特定の話を執筆するために必要な情報だけを切り出します。",
    when: "設計はあるが、執筆さんへ何を渡すか絞りたいとき。",
    input: "設計済みのProjectと対象話。",
    output: "執筆用の話パック。",
  },
  {
    id: "write",
    title: "話パックから本文を書く",
    runtime: "PW90 / 執筆さん",
    purpose: "設計済みの話パックを受け取り、小説本文を立ち上げます。",
    when: "物語の条件が固まり、本文を書き始めるとき。",
    input: "執筆対象の話パック。",
    output: "小説本文と、次工程へ渡す記録。",
  },
  {
    id: "revise",
    title: "本文を完成稿へ寄せる",
    runtime: "TS90 / 修正刃さま",
    purpose: "作品の核と設計境界を守りながら、重複や説明過多を整えます。",
    when: "本文ができ、公開前の文章調整を行うとき。",
    input: "本文と、守るべき設計条件。",
    output: "修正済み本文と検査結果。",
  },
  {
    id: "free-write",
    title: "正本化せず自由に書く",
    runtime: "NW22 / 野良ちゃん",
    purpose: "通常工程の外で、本文の勢いや可能性を優先して走らせます。",
    when: "まだ採用を決めずに、別案や本文の火力を試したいとき。",
    input: "題材、素材、書きたい方向。",
    output: "本線とは分離された試作本文。",
  },
  {
    id: "transfer",
    title: "次のチャットへ作業を移す",
    runtime: "MT00 / ヌル",
    purpose: "現在の制作環境を梱包し、別のチャットでも続けられる状態へ移します。",
    when: "会話上限が近いとき、作業場所を変えるとき。",
    input: "現在マウントされている制作環境。",
    output: "移管用の一式と検査結果。",
  },
] as const;

export default function StartPage() {
  return (
    <main className="portal-main">
      <header className="page-hero page-shell">
        <p className="section-kicker">使う</p>
        <h1>やりたい作業から選ぶ</h1>
        <p>Runtimeのコード名を覚える必要はありません。いま行いたい作業を選んでください。</p><p><a href={runtimeUrl+"/#current-downloads"}>0000年末安定版の配布を確認</a>。TOPのQuick Startは0000の現行配布・施工案内です。400番台の旧セットは保存版として分離しています。</p>
      </header>

      <section id="new-project" className="page-section page-shell first-start">
        <div>
          <p className="section-kicker">初めて使う場合</p>
          <h2>新しいGPT Projectを始める</h2>
          <p>
            0000版の初期施工入力v002から始めます。エーアの現行手順で実Project ID・棚を確認し、DS90用Gゲートと検索Manifestを生成・確認・採用して梱包します。完成マウントではありません。既存Projectには上書きしません。
          </p>
        </div>
        <ol>
          <li><span>1</span>トップのQuick Startで現行配布版と初期施工入力を確認する</li>
          <li><span>2</span>エーアで初期施工し、採用した6棚をProjectへ配置する</li>
          <li><span>3</span>DS90で設計し、PW90へZIP話パックを渡す</li>
        </ol>
        <Link className="button button-primary" href="/#quick-start">一話完成までのQuick Startを見る</Link>
      </section>

      <section id="existing-work" className="page-section page-shell">
        <div className="section-intro"><p className="section-kicker">既存作品の移行</p><h2>今ある本文と設定から始める</h2></div>
        <div className="reading-copy">
          <p>現在採用している設定・本文・進行状態と、保留中の案を用意してください。どれが正本か、どこから再開したいかを明示します。</p>
          <p><a className="text-link" href={firstUseFiles.design}>DS90｜設計さん</a>へ資料を添付し、「既存作品を移行したいです。採用済み資料と保留案を分けて実読し、現行Project構成への移行に必要なものと不足を確認してください。再開したい位置は［位置］です」と伝えます。</p>
          <p>作品を保持したProjectがすでにある場合、現在の棚を使います。版を変更する場合は適合性を先に確認し、現行配布版への無条件の上書きは行いません。新作用の空の初回配置一式で既存の正本や状態を上書きしません。マウント移管が必要な場合は、対象・範囲を確認してからMT00｜ヌルへ明示依頼します。</p>
          <div className="inline-links"><Link href="/start#transfer">チャット間の移管を読む</Link><Link href="/#quick-start">新作のQuick Startへ戻る</Link></div>
        </div>
      </section>

      <section className="page-section page-shell">
        <div className="section-intro">
          <p className="section-kicker">個別に使う</p>
          <h2>工程の途中から使う</h2>
        </div>
        <div className="task-list">
          {tasks.map((task) => (
            <article key={task.id} id={task.id} className="task-card">
              <div className="task-card-title"><h2>{task.title}</h2><span>{task.runtime}</span></div>
              <p className="task-purpose">{task.purpose}</p>
              <dl>
                <div><dt>使うとき</dt><dd>{task.when}</dd></div>
                <div><dt>渡すもの</dt><dd>{task.input}</dd></div>
                <div><dt>返るもの</dt><dd>{task.output}</dd></div>
              </dl>
              <a href={runtimeUrl}>Runtime正本を見る</a>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
