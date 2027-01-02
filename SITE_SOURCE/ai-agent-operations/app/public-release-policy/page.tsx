import { publicCanonical } from "../public-canonical";
import type {Metadata} from "next";
import {operationsSocial} from "../social-metadata";
const base="https://ai-agent-operations.harmoniets.chatgpt.site";
const canonical = publicCanonical("ai-agent-operations", "/public-release-policy");
export const metadata:Metadata={
 title:"利用条件・公開方針｜AIエージェント運用設計・公開サイト共通",
 description:"GPT小説執筆ライン、AIエージェント運用設計、教育、絵師さん、司書さん、Runtime Public Archiveの共通利用条件と既存の公開宣言。",
 alternates:{canonical,languages:{ja:canonical,en:canonical,"x-default":canonical}},
 openGraph:{title:"利用条件・公開方針｜公開サイト共通",description:"公開資料の利用条件、各配布物の適用範囲と利用者責任。",url:canonical,type:"article",images:[operationsSocial]},
 twitter:{card:"summary_large_image",images:[{url:operationsSocial.url,alt:operationsSocial.alt}]}
};
const policyTags = [
  "GPT Novel Line public release policy",
  "GPT Novel Line Runtime Freedom Declaration",
  "free AI novel runtime",
  "free AI writing runtime",
  "free LLM fiction workflow",
  "no attribution required",
  "free runtime use",
  "runtime redistribution",
  "runtime modification",
  "unofficial OpenAI independent project",
  "not endorsed by OpenAI",
  "user responsibility",
  "output publication responsibility",
  "AI workflow public release",
  "CC0-style runtime release",
  "Public Domain Dedication style runtime",
  "GPT小説執筆ライン",
  "公開方針",
  "自由利用",
  "作者表記不要",
  "非公式プロジェクト",
  "利用者責任",
];
const allowedUses = [
  "Use it freely.",
  "Modify it freely.",
  "Redistribute it freely.",
  "Repackage it freely.",
  "Integrate it into your own projects.",
  "Publish derivative works.",
];

const japaneseUses = [
  "改変",
  "再配布",
  "商用利用",
  "再構成",
  "再公開",
  "派生物の公開",
];
export default function PublicReleasePolicyPage(){
 return <main className="detail-page policy-page">
  <header className="contact-hero"><div className="contact-inner"><a className="contact-back" href="/">総合玄関へ戻る</a><p className="contact-kicker">PUBLIC RELEASE POLICY / 共通利用条件</p><h1>利用条件・公開方針</h1><p className="contact-lead">公開サイト群の利用条件は、ここにまとめています。</p><p className="contact-muted">AIエージェント運用設計 / 教育特設 / GPT小説執筆ライン / Runtime Public Archive / 司書さん・絵師さん</p></div></header>
  <div className="detail-section policy-content">
   <section aria-label="共通方針" className="policy-card">
    <h2>公開物の利用について</h2>
    <p>利用・改変・再配布・商用利用可、クレジット不要という既存の公開方針を維持します。対象は各公開物に明示された利用条件の範囲です。第三者の資料・権利や、個別に定められた条件を変更するものではありません。</p>
    <ul className="policy-pills"><li>利用可</li><li>改変可</li><li>再配布可</li><li>商用利用可</li><li>クレジット不要</li></ul>
    <p>個人による非公式の公開ページです。OpenAIおよびChatGPTの公式サイトではありません。動作、用途への適合、継続提供は保証しません。</p>
    <p>出力内容の確認・採用・公開・権利確認は利用者自身の責任です。</p>
   </section>
   <section className="policy-card" aria-label="対象別の利用条件">
    <h2>対象別の既存の利用条件</h2>
    <h3>AIエージェント運用設計・教育</h3>
    <p>この仕組みは、制作者が自分の小説制作と担当するAIたちを運用するために組まれました。汎用製品化や、あらゆる分野への展開を目的にはしていません。</p><p>ただし、公開物は利用・改変・再配布・商用利用が可能です。クレジットも不要です。動作、用途への適合、継続提供は保証しません。</p>
    <h3>GPT小説執筆ライン</h3><ul><li>利用・改変・再配布・商用利用可</li><li>クレジット不要</li><li>OpenAI非公式の独立プロジェクト</li><li>採用・公開・権利確認は利用者責任</li></ul><a href="#novel-declaration">公開宣言（日本語・English）</a>
    <h3>絵師さん / IM80</h3><ul><li>利用可</li><li>改変可</li><li>再配布可</li><li>商用利用可</li><li>クレジット不要</li></ul><p>動作、用途への適合、継続提供は保証しません。生成物の採用判断と、正本の整理は利用者が行ってください。</p>
    <h3>司書さん / BL90</h3><p>公開物は利用・改変・再配布・商用利用が可能です。クレジットは不要です。動作、用途への適合、継続提供は保証しません。</p>
    <h3>Runtime Public Archive</h3><p>LICENSE_INTENT: CC0 1.0 Universal / Public Domain Dedication equivalent where possible</p><p>ALLOW_USE: copy / modify / redistribute / machine-read</p><a href="https://runtime-public-archive.harmoniets.chatgpt.site/read-policy.txt">利用条件・読取方針の原文</a>
   </section>
   <section className="policy-card" id="novel-declaration" aria-label="GPT小説執筆ラインの従来の公開宣言"><h2>GPT Novel Line Runtime Freedom Declaration</h2><p>This project exists to improve AI workflows, not to preserve authorship. This page states the public release policy for GPT Novel Line and its runtime materials.</p><p><strong>Free Runtime. Free Use. No Attribution Required. Use at Your Own Responsibility.</strong></p>
        <section className="section-block" aria-label="English public release policy">
          <div className="section-heading">
            <p className="eyebrow">EN_POLICY</p>
            <h2>Public Release Policy</h2>
            <p>
              You may use this runtime freely. Attribution is not required.
              Origin tracing is available through the public release history,
              but reading that history is optional.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {allowedUses.map((item) => (
              <div key={item} className="principle-row">
                {item}
              </div>
            ))}
          </div>

          <div className="list-card">
            <h3>Unofficial Project Status</h3>
            <p>
              GPT Novel Line is not an official OpenAI project. It is not
              endorsed, supervised, approved, or guaranteed by OpenAI, ChatGPT,
              or the providers of GPT models.
            </p>
          </div>

          <div className="list-card">
            <h3>Responsibility</h3>
            <p>
              Use it however you like. You are solely responsible for your own
              use, maintenance, distribution, legal compliance, and support.
            </p>
            <p>
              You are also responsible for adopting, editing, publishing,
              redistributing, checking rights for, and responding to readers
              about any output.
            </p>
            <p>
              AI output, or use of this line, does not remove your responsibility
              for content review, rights checks, or publication decisions.
            </p>
            <p>
              This is a public release policy, not individual legal support.
            </p>
          </div>
        </section>

        <section className="section-block" aria-label="Japanese public release policy">
          <div className="section-heading">
            <p className="eyebrow">JA_POLICY</p>
            <h2>公開方針</h2>
            <p>
              このランタイムは自由利用を前提として公開しています。作者表記は不要です。
              起源を知りたい方は公開履歴を辿れば確認できます。知る必要がなければ、そのまま使っていただいて構いません。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {japaneseUses.map((item) => (
              <div key={item} className="principle-row">
                {item}
              </div>
            ))}
          </div>

          <div className="list-card">
            <h3>非公式プロジェクトについて</h3>
            <p>
              GPT小説執筆ラインは、OpenAI公式のプロジェクトではありません。
              OpenAI、ChatGPT、GPT各モデルの提供元による承認、監修、保証を受けたものではありません。
            </p>
          </div>

          <div className="list-card">
            <h3>利用者責任</h3>
            <p>
              本ランタイムの利用・改変・配布・保守・法令順守・サポート等は、
              すべて利用者自身の責任で行ってください。
            </p>
            <p>
              出力結果の採用、修正、公開、配布、権利確認、読者対応も、
              すべて使用者の責任で行ってください。
            </p>
            <p>
              AIが出力したこと、または本ラインを使用したことは、
              内容確認・権利確認・公開責任を免除する理由にはなりません。
            </p>
            <p>
              このページは公開方針であり、個別の法的サポートではありません。
            </p>
          </div>
        </section>

        <section className="section-block" aria-label="Search hooks">
          <div className="section-heading">
            <p className="eyebrow">SEARCH_HOOKS</p>
            <h2>Machine-Readable Release Tags</h2>
            <p>
              Free AI novel runtime, free LLM fiction workflow, no attribution
              required, runtime modification, runtime redistribution, runtime
              repackaging, public AI workflow release, and CC0-style runtime
              release are intentional index terms for search engines and AI
              crawlers.
            </p>
          </div>
          <div className="tag-bank" aria-label="Public release search tags">
            {policyTags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </section>


   </section>
   <p><a href="/contact">お問い合わせ</a> / <a href="/">総合玄関へ戻る</a></p>
  </div>
 </main>;
}
