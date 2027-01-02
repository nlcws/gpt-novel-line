import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";
import { operationsSocial } from "../social-metadata";
const base="https://ai-agent-operations.harmoniets.chatgpt.site";
export const metadata:Metadata={
 title:"お問い合わせ｜AIエージェント運用設計",
 description:"公開サイト、教材、Runtime配布物に関するお問い合わせの共通窓口です。",
 alternates:{canonical: publicCanonical("ai-agent-operations", "/contact") },
 openGraph:{title:"お問い合わせ｜AIエージェント運用設計",description:"公開サイト、教材、Runtime配布物に関するお問い合わせの共通窓口です。",url:base+"/contact",type:"website",images:[operationsSocial]},
 twitter:{card:"summary_large_image",title:"お問い合わせ｜AIエージェント運用設計",description:"公開サイト、教材、Runtime配布物に関するお問い合わせの共通窓口です。",images:[{url:operationsSocial.url,alt:operationsSocial.alt}]},
};
const address="gpt_novel_line@proton.me";
const subject=encodeURIComponent("GPT小説執筆ライン・公開資料へのお問い合わせ");
const body=encodeURIComponent("対象ページのURL：\n教材・資料名／版（分かる場合）：\n内容：\n必要に応じて、使用環境・発生条件：\n");
const mailto="mailto:"+address+"?subject="+subject+"&body="+body;
export default function ContactPage(){
 return <main className="detail-page contact-page">
  <header className="contact-hero">
   <div className="contact-inner"><a className="contact-back" href="/">総合玄関へ戻る</a>
    <p className="contact-kicker">CONTACT / 共通窓口</p><h1>お問い合わせ</h1>
    <p className="contact-lead">公開サイト・教材・Runtimeについて、気づいたことをお知らせください。</p>
    <p className="contact-muted">AIエージェント運用設計 / 教育特設 / GPT小説執筆ライン / Runtime Public Archive / 司書さん・絵師さんの共通窓口です。</p>
   </div>
  </header>
  <section className="contact-inner contact-content" aria-label="お問い合わせのご案内">
   <article className="contact-card"><h2>こんなときに</h2><ul>
    <li><strong>教材・記事へのご意見</strong><span>分かりにくかった箇所や、内容へのご指摘。</span></li>
    <li><strong>誤記・資料の不一致</strong><span>記載の誤り、版や参照先の食い違い。</span></li>
    <li><strong>不具合・リンク切れ</strong><span>サイトの表示、操作、配布物の取得など。</span></li>
   </ul></article>
   <article className="contact-card contact-mail"><h2>メールでお問い合わせ</h2>
    <p className="contact-address"><a href={"mailto:"+address}>{address}</a></p>
    <a className="contact-primary" href={mailto}>メール作成画面を開く</a>
    <p className="contact-small">メールアプリが開かない場合は、上のアドレスをコピーしてご利用ください。送信前に内容をご自身で確認してください。</p>
    <h3>添えていただけると助かること</h3>
    <ul className="contact-check"><li>対象ページのURL</li><li>教材・資料の名前や版（分かる範囲で）</li><li>何が起きたか、どこが気になったか</li></ul>
   </article>
   <aside className="contact-caution"><strong>お問い合わせにあたって</strong><p>公開資料の改善に役立てるための窓口です。個別の運用設計・導入サポートや返信を保証するものではありません。個人情報・機密資料・認証情報などは送らないでください。このページからメールを自動送信したり、入力内容をサイトに保存したりする仕組みはありません。</p></aside>
   <div className="contact-return"><a href="/">総合玄関</a><a href="/education">教育特設</a><a href="/articles">記事・要綱</a></div>
  </section>
 </main>
}
