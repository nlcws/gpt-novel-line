import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";
import { educationSocial } from "../social-metadata";
import { course, materials, why, practical, advanced, articleCatalog } from "./data";
import { beginner, bundles, modules, moduleNotes, teaching, expressionRuntime } from "./education-materials";
import CopyPrompt from "./copy-prompt";
import WellIllustration from "./well-illustration";

export const metadata:Metadata = {
  title:"AIの使い方を基礎から学ぶ｜AIと仕事をつくる・教育教材",
  description:"ChatGPTなど普段のAIと学ぶ初心者向け教材。AIの間違いへの気づき、指示の出し方、出力の確認、創作の実習、運用設計と検証の解説をTXT・ZIPで公開。",
  alternates:{canonical: publicCanonical("ai-agent-operations", "/education") },
 openGraph:{type:"website",locale:"ja_JP",siteName:"AIエージェント運用設計",url:"https://ai-agent-operations.harmoniets.chatgpt.site/education",title:"AIの使い方を基礎から学ぶ｜AIと仕事をつくる・教育教材",description:"ChatGPTなど普段のAIと学ぶ初心者向け教材。AIの間違いへの気づき、指示の出し方、出力の確認、創作の実習、運用設計と検証の解説をTXT・ZIPで公開。",images:[educationSocial]},
 twitter:{card:"summary_large_image",title:"AIの使い方を基礎から学ぶ｜AIと仕事をつくる・教育教材",description:"ChatGPTなど普段のAIと学ぶ初心者向け教材。AIの間違いへの気づき、指示の出し方、出力の確認、創作の実習、運用設計と検証の解説をTXT・ZIPで公開。",images:[{url:educationSocial.url,alt:educationSocial.alt}]}
};
export default function EducationPage(){
 return <main className="detail-page education-page">
  <header className="education-hero edu-welcome"><div className="detail-hero-inner edu-hero-layout">
   <div className="edu-welcome-copy"><p className="edu-welcome-label">AIも、人も、一緒に上手くなる。</p>
    <h1>AIとの仕事、<br/><span>「あれ？」</span>から。</h1>
    <p className="lead">頼んだものと少し違う。直してほしい所だけ伝えたのに、ほかまで変わってしまった。そんな小さな気づきが、学びの入口です。</p>
    <p className="edu-welcome-note">AIの使い方・出力の確認・創作を、基礎から学ぶ教材です。<br/>特別な知識も、長い指示もいりません。<br/>いつものAIと、ひとつずつ学んでいきましょう。</p>
    <div className="education-hero-buttons"><a className="education-primary" href="#try">まずはここから</a><a className="education-secondary" href="#mini-try">ちょっと体験する</a></div>
   </div>
   <div className="edu-welcome-art"><WellIllustration/><p>水がちゃんと届いたかな？</p></div>
  </div></header>
  <div className="edu-steps-strip"><div><span>気づく</span><p>いつもと違うかも</p></div><div><span>わかる</span><p>なぜ違うのだろう</p></div><div><span>使ってみる</span><p>自分のAIとの仕事で</p></div></div>

  <section className="detail-section education-section edu-start" id="try" aria-labelledby="try-title">
   <p className="edu-section-label">さあ、始めよう</p><h2 id="try-title">読む？ それとも、試す？</h2>
   <p>気になる教材をひとつ選んで「AIに渡す（コピー）」を押し、いつものチャットへ貼り付けてください。ファイルで渡したいときはTXTを取得できます。</p>
   <div className="edu-start-grid">
    <article className="edu-start-card edu-reading-card"><span className="edu-mode"><span aria-hidden="true">☀</span> まず読む</span><h3>井戸から始める</h3><p className="edu-big-note">水を汲むことと、<br/>水が届くことは違う。</p><p>身近な井戸の話を、あなたのAIの使い方に結びつけて解説してくれます。質問や実習なしで始められます。</p><div className="education-links"><CopyPrompt {...beginner[0]} primary/><a href={beginner[0].href} download>TXTを取得</a><a href={beginner[0].href}>本文</a></div><small>00 / イントロ・解説</small></article>
    <article className="edu-start-card edu-do-card"><span className="edu-mode"><span aria-hidden="true">☁</span> ちょっと試す</span><h3>AIの出力を見る目を持つ</h3><p className="edu-big-note">「何か違うかも？」<br/>だけでも、大丈夫。</p><p>AIがあなたに合った短い例を一問ずつ出します。理由をうまく説明できなくても、気づくことから始められます。</p><div className="education-links"><CopyPrompt {...beginner.find(x=>x.code==="01"&&x.kind==="practice")!} primary/><a href={beginner.find(x=>x.code==="01"&&x.kind==="practice")!.href} download>実習TXT</a><a href={beginner.find(x=>x.code==="01"&&x.kind==="practice")!.href}>本文</a></div><small>01 / 一般・基礎・実習</small></article>
   </div>
   <article className="edu-quiet-card"><div><span className="education-label">01 / 一般・基礎・解説</span><h3>仕組みから知りたい人はこちら。</h3><p>AIに頼む時、何を伝えて、何を見ればいいのか。あなたの普段の使い方に合わせて説明します。</p></div><div className="education-links"><CopyPrompt {...beginner.find(x=>x.code==="01"&&x.kind==="explain")!}/><a href={beginner.find(x=>x.code==="01"&&x.kind==="explain")!.href} download>解説TXT</a><a href={beginner.find(x=>x.code==="01"&&x.kind==="explain")!.href}>本文</a></div></article>
   <aside className="edu-reassurance"><strong>全部やらなくてもいい。</strong><p>認識し、理解して、日常のAI利用で実践できれば十分です。全員が運用を設計する必要はありません。</p></aside>
   <section className="edu-mini" id="mini-try" aria-labelledby="mini-title">
    <p className="edu-section-label">小さな体験 / 架空の例</p><h3 id="mini-title">この案内、使えそうですか？</h3><p>まずは、ゆっくり見比べてみてください。</p>
    <div className="edu-mini-grid"><div><span>渡したメモ</span><p>会場：市民ホール<br/>開始：15時</p></div><div><span>AIから返ってきた案内</span><p>市民ホールで<br/>16時から始まります。</p></div></div>
    <details className="edu-answer"><summary>どうだったか、解説を見る</summary><p>時刻が15時から16時に変わっています。読みやすい案内でも、資料と違うものはそのまま使えません。AI側も資料と出力を突き合わせて確認できると、双方の手戻りが減ります。</p><p>違和感の理由が言えなくても大丈夫。続きを自分のAIと試したい人は、01の実習編へ。</p><CopyPrompt {...beginner.find(x=>x.code==="01"&&x.kind==="practice")!}/></details>
   </section>
   <article className="edu-creative"><div className="edu-creative-icon" aria-hidden="true"><svg viewBox="0 0 70 70" fill="none"><rect x="15" y="13" width="40" height="47" rx="6" fill="#FFF9DF" stroke="#325C55" strokeWidth="3"/><path d="M25 26H45M25 35H45M25 44H37" stroke="#325C55" strokeWidth="3" strokeLinecap="round"/><path d="M48 10L58 16L38 47L30 51L31 42Z" fill="#F3976C" stroke="#325C55" strokeWidth="3" strokeLinejoin="round"/></svg></div><div><span className="education-label">02 / 表現・創作</span><h3>表現をもっと楽しみたいなら。</h3><p>同じ指示でも違う答えが成立します。書き分けを見て、欲しい差をご自身のAIと探しましょう。</p><details className="edu-inline-details"><summary>表現・創作の教材を開く</summary>{beginner.filter(x=>x.code==="02").map(x=><div className="edu-format-row" key={x.href}><div><strong>{x.kind==="explain"?"解説編":"実習編"}</strong><p>{x.description}</p></div><div className="education-links"><CopyPrompt {...x}/><a href={x.href} download>TXTを取得</a><a href={x.href}>本文</a></div></div>)}</details><section className="edu-inline-details" id="expression-lab" aria-labelledby="expression-lab-title"><span className="education-label">02 / 任意の追加教材（ZIP）</span><h4 id="expression-lab-title">{expressionRuntime.title}</h4><p>{expressionRuntime.description}</p><p>{expressionRuntime.start}</p><p className="education-small">{expressionRuntime.scope}</p><div className="education-links"><a href={expressionRuntime.href} download>表現の実験室 Runtime ZIPを取得</a><a href={expressionRuntime.validation.href}>製造・検査記録を読む</a></div><p className="education-small">{expressionRuntime.validation.status}</p></section></div></article>
   <details className="education-stage edu-extra"><summary><div><h3>従来の基礎Runtime教材も使う</h3><p>Foundations・LOOP DRILL・FAILURE LAB。必要な教材を選択できます。</p></div></summary>
    <div className="edu-detail-content"><div className="education-grid education-grid-three">{materials.map(m=><article className="education-card" key={m.id}><span className="education-label">{m.kind}</span><h3>{m.title}</h3><p>{m.purpose}</p><p className="education-small">{m.start}</p><div className="education-links"><a href={m.zip}>教材ZIPを取得</a><a href={m.article}>教材の説明を読む</a></div></article>)}</div><p className="education-small">従来教材は年末配布選定版の公開棚を参照しています。03以降の新教材は解説専用です。</p></div>
   </details>
  </section>

  <section className="detail-section education-section edu-more-section" id="more"><p className="edu-section-label">必要になったときに</p><h2>もう少し、深く知りたくなったら。</h2><p>基礎ができればそれだけで十分。仕事を続ける・仕組みを作る・自分の用途を深掘りする時に、下のテーマから必要なものだけを開いてください。</p><div className="edu-library-link"><div><strong>教材・原文記事棚</strong><p>11の解説と98の記事。ひとつずつ検索・コピーできます。</p></div><a className="edu-button" href="/education/library">教材を探す</a></div>
  <details className="edu-more-panel" id="governance"><summary><div><span className="edu-section-label">もっと知りたい人へ</span><h3>03〜05　仕事を続ける・仕組みを作る</h3><p>統治・運用・構築・用途別事例。解説専用。</p></div><span className="edu-open-label">開く</span></summary><div className="edu-more-content">
   <p className="section-index">統治 / 若い衆から親方へ</p><h2>自分のAIと、仕事を組むための知識。</h2>
   <p>基礎を実践できる人が、任せる範囲や仕組みを考える領域です。実装する技術を一人で習得する必要はありません。AIと相談しながら、何を守り、何を実現するかを判断するための解説です。</p>
   <div className="education-grid education-grid-three">{modules.filter(m=>/^(03|04|05)/.test(m.id)).map(m=><article className="education-card" key={m.id}><span className="education-label">{m.id} / 解説</span><h3>{m.title}</h3><p>{moduleNotes[m.id]}</p><div className="education-links"><CopyPrompt {...m}/><a href={m.href} download>TXTを取得</a><a href={m.href}>本文</a><a href={"/education/library?topic="+m.id+"#articles"}>原文記事棚</a></div></article>)}</div>
   <aside className="education-aside"><strong>03以降は解説のみ。</strong><p>実習・採点・進級は行いません。必要な仕事に合わせて理解を深め、相方のAIに設計や実装を相談するための教材です。</p></aside>
  </div></details>
  <details className="edu-more-panel" id="management"><summary><div><span className="edu-section-label">仕組みを考える人へ</span><h3>06〜08　運用管理設計</h3><p>Bottom-up・要綱・AIの歴史。解説専用。</p></div><span className="edu-open-label">開く</span></summary><div className="edu-more-content">
   <p className="section-index">運用管理設計 / 仕組みの成立を考える</p><h2>現場を成り立たせる仕組みそのものへ。</h2>
   <p>運用や統治、構築・検証の把握を土台に、必要な構造が生まれる原則、要綱、歴史的な背景を学ぶ。資格や到達度の認定ではなく、設計の理解を深めるための資料です。</p>
   <div className="education-grid education-grid-three">{modules.filter(m=>/^(06|07|08)$/.test(m.id)).map(m=><article className="education-card" key={m.id}><span className="education-label">{m.id} / 解説</span><h3>{m.title}</h3><p>{moduleNotes[m.id]}</p><div className="education-links"><CopyPrompt {...m}/><a href={m.href} download>TXTを取得</a><a href={m.href}>本文</a></div></article>)}</div>
   <div className="edu-package-panel"><h3>03以降をまとめて利用する</h3><p>解説11本＋原文記事98本。同じ教材で、利用方法だけが異なります。</p><div className="edu-basic-grid">{bundles.map(b=><article className="education-card" key={b.href}><h3>{b.title}</h3><p>{b.description}</p><div className="education-links"><a className="edu-action-primary" href={b.href} download>ZIPを取得</a></div><p className="education-small">v001 / {Math.round(b.bytes/1024).toLocaleString()} KiB</p></article>)}</div><div className="education-links"><a href="/education/library">原文記事を単体で探す</a><a href={teaching.routeIndex.href}>テーマ索引（TXT）</a><a href="/education-index.json">AI向け索引（JSON）</a></div><p className="education-small">2026-12-31配布版。配布物の静的検証済み。AIの指示遵守・各社の読込可否・利用枠は保証しません。</p></div>
  </div></details>

  <details className="edu-more-panel" id="why"><summary><div><span className="edu-section-label">設計の背景</span><h3>なぜ、そこまで定義するの？</h3><p>必要が生まれたところで、仕組みを育てる理由。</p></div><span className="edu-open-label">開く</span></summary><div className="edu-more-content">
   <p className="section-index">WHY / なぜ、そこまで定義するのか</p><h2 id="why-title">面倒な定義を増やしたいわけではない。</h2>
   <p className="education-intro">一回の返答が出たことと、条件を守ったこと、次も同じ仕事を続けられることは違います。仕事が長くなり、渡す相手や守る条件が増えるほど、どの情報を使うのか、誰が決めるのか、どこで止めるのかという問題が生まれます。</p>
   <p>ここに置くのは、公開実装で何を守るために定義してきたかを知るための四つの参考資料です。読む順番は必須ではありません。最初から全員が同じ構造を組む必要もありません。</p>
   <div className="education-why-grid">{why.map(w=><article className="education-card education-why-card" key={w.id}>
    <p className="education-label">{w.file}</p><h3>{w.title}</h3>
    <dl><div><dt>困ること</dt><dd>{w.problem}</dd></div><div><dt>何を定義するか</dt><dd>{w.design}</dd></div><div><dt>仕事に持ち帰ること</dt><dd>{w.lesson}</dd></div></dl>
    <p className="education-small">{w.status}</p><div className="education-links"><a href={w.href}>{w.label}</a><a href={w.extraHref}>{w.extraLabel}</a></div>
   </article>)}</div>
   <aside className="education-aside"><strong>定義を作る前に、何を守る必要があるのか。</strong><p>一つの仕事なら一つの確認で済むこともあります。仕事が増えたから分ける、条件が失われるから残す、誤りを次へ流さないために止める。必要が生まれたところで仕組みを育て、必要がなくなったら見直すことも運用です。</p></aside>
  </div></details>

  <details className="edu-more-panel" id="course"><summary><div><span className="edu-section-label">既存の学習記事</span><h3>冬期講習・全32記事</h3><p>従来のコースを原典として参照できます。</p></div><span className="edu-open-label">開く</span></summary><div className="edu-more-content">
   <p className="section-index">LEARNING ROUTES / 学習コース</p><h2 id="course-title">仕事を一段ずつ広げる。</h2>
   <p>既存の冬期講習32記事を、原典参照用に残しています。現在の教育TXTの進行や必須受講順ではありません。</p>
   <div className="education-links"><a href={course.intro.url}>冬期講習の総合入口（原典）</a><a href={course.position.url}>自分の現在地を確認する</a><a href={course.magazine}>学習コース・マガジン（全体）</a></div>
   <div className="education-stage-list">{course.stages.map((stage,i)=><details key={stage.id} className="education-stage" id={"stage-"+stage.id}>
    <summary><span className="education-stage-num">{String(i+1).padStart(2,"0")}</span><div><h3>{stage.title}</h3><p>{stage.summary}</p></div><span className="education-stage-count">{stage.lessons.length} 本</span></summary>
    <ol className="education-lesson-list">{stage.lessons.map(l=><li key={l.url}><a href={l.url}>{l.title}</a><p>{l.label}</p></li>)}</ol>
   </details>)}</div>
   <p className="education-small">この一覧には総合入口・現在地・特別補講を含む32記事の参照先があります（2026-12-30確認）。自律の補講は、すでに委任してよい運用が成立しているという意味ではありません。</p>
  </div></details>

  <details className="edu-more-panel" id="practice"><summary><div><span className="edu-section-label">実例・検証</span><h3>実際の仕事と検証資料</h3><p>公開実装・比較・検証資料。</p></div><span className="edu-open-label">開く</span></summary><div className="edu-more-content">
   <p className="section-index">SEE / 実践・検証資料</p><h2 id="practice-title">実際の仕事と、確かめるための資料。</h2>
   <p>学習した概念がどのように用途別の仕事へ現れるのか、公開実装と試行記録から辿れます。記録の成功と、自分の環境での再現は区別してください。</p>
   <div className="education-grid education-grid-three">{practical.map(x=><a className="education-card education-card-link" href={x.href} key={x.href}><h3>{x.title}</h3><p>{x.purpose}</p></a>)}</div>
  </div></details>

  <details className="edu-more-panel" id="advanced"><summary><div><span className="edu-section-label">発展・原典</span><h3>仕組みを設計するための資料</h3><p>要綱、連載記事、配布棚、全記事への入口。</p></div><span className="edu-open-label">開く</span></summary><div className="edu-more-content">
   <p className="section-index">BUILD / 発展・設計</p><h2 id="advanced-title">仕組みそのものを設計したい人へ。</h2>
   <p>仕事の条件が明確になったら、設計・実装・保守の考え方と実際の配布物を照合します。定義正本、Draft、過去の実装記録を混同しないよう、状態は各記事で確認してください。</p>
   <div className="education-grid education-grid-three">{advanced.map(x=><a className="education-card education-card-link" href={x.href} key={x.href}><h3>{x.title}</h3><p>{x.purpose}</p></a>)}</div>
   <h3 className="education-catalog-title">運用設計の公開記事を探す</h3>
   <p>既存「記事・要綱」の本文ミラーを6分類で辿れます。深く読みたいときだけ開いてください。</p>
   <div className="education-stage-list">{articleCatalog.map(g=><details className="education-stage" key={g.id}><summary><div><h3>{g.title}</h3><p>{g.description}</p></div><span className="education-stage-count">{g.entries.length} 本</span></summary><ul className="education-lesson-list">{g.entries.map(a=><li key={a.href}><a href={a.href}>{a.title}</a><p>{a.version} / {a.summary}</p></li>)}</ul></details>)}</div>
   <div className="education-links"><a href="/articles">既存の全記事入口</a><a href="https://note.com/gpt_novel_line/m/ma57a4b8db3e6">運用設計マガジン</a><a href={course.source}>人にもAIにも使える総合索引</a><a href="/education-index.json">教育用機械可読索引</a><a href="/site-index.json">5サイト共通AI索引</a></div>
  </div></details>
  </section>
  <section className="detail-section education-section"><h2>今日の仕事で、一つ気づけたら、それでいい。</h2><p>自分のAIと必要な知識を深め、人間もAIも無駄な手戻りを減らす。必要なときだけ、仕事と責任範囲を広げてください。</p><div className="education-links"><a href="#try">実技へ戻る</a><a href="/">総合玄関へ戻る</a></div></section>
 </main>
}
