import { publicCanonical } from "../../public-canonical";
import type { Metadata } from "next";
import { educationSocial } from "../../social-metadata";
import { modules, evidence, teaching, moduleNotes, expressionRuntime } from "../education-materials";
import ArticleSearch from "./search";
import CopyPrompt from "../copy-prompt";
export const metadata:Metadata={
 title:"AI運用・統治・構築・検証の教材と記事｜AIと仕事をつくる",
 description:"03以降の単体解説TXT11本、公開記事由来の98本の解説用TXT。用途別に探して、必要な教材だけAIに渡す。",
 alternates:{canonical: publicCanonical("ai-agent-operations", "/education/library") },
 openGraph:{type:"website",locale:"ja_JP",siteName:"AIエージェント運用設計",url:"https://ai-agent-operations.harmoniets.chatgpt.site/education/library",title:"AI運用・統治・構築・検証の教材と記事｜AIと仕事をつくる",description:"03以降の単体解説TXT11本、公開記事由来の98本の解説用TXT。用途別に探して、必要な教材だけAIに渡す。",images:[educationSocial]},
 twitter:{card:"summary_large_image",title:"AI運用・統治・構築・検証の教材と記事｜AIと仕事をつくる",description:"03以降の単体解説TXT11本、公開記事由来の98本の解説用TXT。用途別に探して、必要な教材だけAIに渡す。",images:[{url:educationSocial.url,alt:educationSocial.alt}]}
};
export default function EducationLibrary(){
 return <main className="detail-page education-page education-library">
  <header className="education-hero edu-library-hero"><div className="detail-hero-inner">
   <p className="edu-section-label">気になるテーマからどうぞ</p>
   <h1>教材の本棚。<br/><span>ひとつ、手に取って。</span></h1>
   <p className="lead">解説11本と原文記事98本。気になるものをコピーして、いつものAIと読んでいけます。全部を読む必要はありません。</p>
   <div className="education-hero-buttons"><a className="education-primary" href="#topics">テーマから選ぶ</a><a className="education-secondary" href="#articles">記事から探す</a><a className="education-secondary" href="/education">教育入口に戻る</a></div>
  </div></header>
  <section className="detail-section education-section" id="topics">
   <h2>解説のテーマ</h2><p>03以降はすべて解説・相談専用です。実践・採点・進級を要求しません。</p>
   <div className="education-grid education-grid-three">{modules.map(m=><article className="education-card" key={m.id}><span className="education-label">{m.id} / {m.level}</span><h3>{m.title}</h3><p>{moduleNotes[m.id]}</p><p className="education-small">{m.chars.toLocaleString()}字・関連原文 {m.source_ids.length}本</p><div className="education-links"><CopyPrompt {...m}/><a href={m.href} download>TXTを取得</a><a href={m.href}>本文を読む</a></div></article>)}</div>
  </section>
  <section className="detail-section education-section" id="articles">
   <h2>原文記事を一つずつ読む</h2><p>公開noteの2026-12-20時点のテキスト化本文を改稿せず、AI向けの解説指示を付加しています。画像・添付実体は収録していません。記事時点の記録と現行仕様を区別してください。</p>
   <ArticleSearch articles={evidence} modules={modules.map(m=>({id:m.id,title:m.title}))}/>
  </section>
  <section className="detail-section education-section"><h2>一括取得とAI向け索引</h2><article className="education-card"><span className="education-label">02 / 表現・創作・任意の追加教材</span><h3>{expressionRuntime.title}</h3><p>{expressionRuntime.description}</p><div className="education-links"><a href={expressionRuntime.href} download>表現の実験室 Runtime ZIPを取得</a><a href={expressionRuntime.validation.href}>製造・検査記録を読む</a><a href="/education#expression-lab">利用案内</a></div><p className="education-small">{expressionRuntime.validation.status}</p></article><div className="education-links">{teaching.packages.map(p=><a key={p.href} href={p.href} download>{p.title}</a>)}<a href={teaching.routeIndex.href}>軽量テーマ索引（TXT）</a><a href="/education-index.json">教育索引（JSON）</a><a href="/education">教育入口に戻る</a></div><p>配布物は静的検証済み。各社での解説挙動やZIP読込可否・利用枠は保証しません。</p></section>
 </main>
}
