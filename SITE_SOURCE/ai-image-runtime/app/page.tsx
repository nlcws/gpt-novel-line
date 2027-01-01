import SharedMobileMenu from "./shared-mobile-menu";

const operationsUrl = "https://ai-agent-operations.harmoniets.chatgpt.site/";

const downloads = [
  { step: "01", code: "ZERO START SET / v001", title: "新規Project投入一式", body: "IM80 v013 CANDIDATE v005、000_IC、011_G、012_CAをまとめた初期投入用セットです。", href: "/downloads/TMP_IM80_ZERO_START_SET_v001.zip", label: "一式をダウンロード" },
  { step: "02", code: "IM80 / v013 CANDIDATE v005", title: "画像生成・画像正本化Runtime", body: "ROUGH、CANONIZATION、CANON_ASSET、ILLUSTRATIONを切り替え、正本が無い状態から正本化まで扱います。", href: "/downloads/TMP_IM80_v013_IMAGE_RUNTIME_CANDIDATE_v005.zip", label: "IM80をダウンロード" },
  { step: "03", code: "000_IC / CONTROL", title: "画像制御・resident棚", body: "IM80の固定制御棚。ZERO_START_READYから開始し、IMT00、SP00、エーア補助を置きます。", href: "/downloads/000_IC.zip", label: "000_ICをダウンロード" },
  { step: "04", code: "011_G / LOCAL GATE", title: "画像ローカルゲート", body: "Project-neutralな画像側ゲート。棚境界、読み順、019イベントPACKの扱いを固定します。", href: "/downloads/011_G_v000.zip", label: "011_Gをダウンロード" },
  { step: "05", code: "012_CA / EMPTY CANON", title: "採用済み画像正本棚", body: "明示採用された再利用可能な画像正本だけを置く棚。ZERO STARTでは空で正常です。", href: "/downloads/012_CA_v000.zip", label: "012_CAをダウンロード" },
];

const flow = [
  ["ROUGH", "正本が無い新規キャラクターや新規案を、候補として起こす。"],
  ["CANONIZATION", "顔、身体、色、衣装、小物などをLOCKし、ユーザー採用で正本化する。"],
  ["CANON_ASSET", "三面図、キャラシート、表情、衣装パーツなどをテンプレートで正確に組む。"],
  ["ILLUSTRATION", "サムネ、扉絵、イベント絵などを、PRE_GENERATION_REVIEW（生成前レビュー）後に一枚ずつ作る。"],
];

export default function Home() {
  const structuredData = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "AI画像生成・画像編集Runtime", alternateName: "絵師さん / IM80", applicationCategory: "DesignApplication", operatingSystem: "ChatGPT Project / chat-based AI environment", description: "チャットAIへ画像生成・画像編集・画像正本化の設計、正本参照、停止条件、生成前承認を載せる非公式Runtime。", url: "https://ai-image-runtime.harmoniets.chatgpt.site/", isBasedOn: operationsUrl, inLanguage: "ja" };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context": "https://schema.org", "@type": "WebSite", "name": "AI画像生成・画像編集Runtime", "url": "https://ai-image-runtime.harmoniets.chatgpt.site/", "inLanguage": "ja", "alternateName": "絵師さん / IM80"}) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <header className="site-header shared-local-header">
        <a className="brand" href="#top" aria-label="ページ先頭へ"><span className="brand-mark" aria-hidden="true">IM</span><span><strong>絵師さん</strong><small>IM80 / IMAGE ATELIER</small></span></a>
        <nav aria-label="ページ内ナビゲーション"><a href="#start">導入</a><a href="#workflow">工程</a><a href="#canon">正本</a><a href="#scale">拡張</a></nav>
      <SharedMobileMenu links={[["導入", "#start"], ["工程", "#workflow"], ["正本", "#canon"], ["拡張", "#scale"]]}/></header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> 制作アトリエ / IM80</p><p className="hero-kicker">AI画像生成・画像編集Runtime</p>
          <h1>絵を出す前に、<br /><em>その世界を読む。</em></h1>
          <p className="lead">「絵柄を揃える」だけではなく、誰が、どこで、何を使い、どう生きているかまで正本から読み、画像の設計、生成、正本化を一つの工程として扱うチャットAI用Runtimeです。</p>
          <div className="hero-actions"><a className="button primary" href="#start">導入する</a><a className="button secondary" href="#workflow">制作工程を見る</a></div>
        </div>
        <div className="hero-visual">
          <figure className="study">
            <img src="/atelier-study.svg" width="660" height="520" alt="下絵と参照用の人物資料、完成イメージを一枚ずつ組み合わせる制作アトリエの概念図" />
            <figcaption><span>ATELIER STUDY / 01</span><span>制作工程の概念図（生成・検証実績ではありません）</span></figcaption>
          </figure>
          <aside className="runtime-card" aria-label="Runtime構成"><div className="version-heading"><div><p>保存配布 / IM80</p><strong>IM80</strong></div><span className="status">ZERO START</span></div><dl><div><dt>Runtime</dt><dd>旧配布 v013 CANDIDATE v005</dd></div><div><dt>Control</dt><dd>000_IC</dd></div><div><dt>Gate / Canon</dt><dd>011_G + 012_CA</dd></div></dl></aside>
        </div>
      </section>

      <div className="route-strip" aria-label="目的から選ぶ">
        <a href="#workflow"><span>01 / 制作の流れ</span><strong>描く・編集する</strong><small>4つのモードと生成前レビュー</small></a>
        <a href="#canon"><span>02 / 参照資料</span><strong>同じ世界を描き続ける</strong><small>画像とテキストの正本</small></a>
        <a href="#scale"><span>03 / 制作環境</span><strong>必要な棚を組む</strong><small>制御・ゲート・一時資料</small></a>
        <a href="#start"><span>04 / 導入</span><strong>Runtimeを入手する</strong><small>現行配布と保存配布</small></a>
      </div>

      <section className="section intro"><p className="section-tag">POSITION</p><div><h2>小説ラインとは別の棚。<br />運用設計は共通です。</h2><p>画像を使わない制作へ持ち込む必要はありません。小説制作の補助としてIM80だけを使うことも、画像専用Projectを組むこともできます。役割分離、正本、受け渡し、停止条件という上位の運用設計は共通です。</p></div></section>

      <section className="dark-section" id="start"><aside className="distribution-notice" aria-label="現在の配布先"><p><strong>0000 年末安定版（2026-12-30）</strong>　画像Runtime本体・初回配置・正本テンプレートはこちらを優先。以下のv001セット・v005候補は従来の保存配布です。</p><nav aria-label="年末安定版の画像配布"><a href="https://runtime-public-archive.harmoniets.chatgpt.site/runtime-archive/downloads/0000/TMP_IM80_v013_IMAGE_RUNTIME.zip">IM80 v013 本体</a><a href="https://runtime-public-archive.harmoniets.chatgpt.site/runtime-archive/downloads/0000/TMP_IM80_ZERO_START_SET_v002.zip">ZERO START v002</a><a href="https://runtime-public-archive.harmoniets.chatgpt.site/runtime-archive/downloads/0000/TMP_IM80_CANON_TEMPLATE_STANDARD_v002.zip">正本テンプレート v002</a><a href="https://runtime-public-archive.harmoniets.chatgpt.site/#current-downloads">全配布一覧</a></nav></aside><div className="section-shell"><div className="section-overline"><span>01 / 配布資料</span><span>ARCHIVE</span></div><p className="section-tag light">旧配布 / QUICK START</p><h2>ZERO STARTは、三つの棚を最初から分ける。</h2><div className="download-grid">{downloads.map((item) => <article key={item.code} className="download-card"><span className="step">{item.step}</span><p>{item.code}</p><h3>{item.title}</h3><div className="card-rule" /><p className="body">{item.body}</p><a href={item.href} download>{item.label}</a></article>)}</div><div className="start-note"><strong>最小構成</strong><span>新規ProjectではZERO START SETを投入します。起動後は000_ICがZERO_START_READYを返し、011_Gで棚境界を読み、空の012_CAを正常状態として扱います。019_* はイベント・特別企画・コラボ資料が実在してユーザーが投入した時だけ作ります。</span></div></div></section>

      <section className="section workflow" id="workflow"><div className="section-overline"><span>02 / 制作工程</span><span>WORKFLOW</span></div><p className="section-tag">FOUR MODE LIFECYCLE</p><div className="section-title"><h2>正本が無い状態から、正本化まで扱う。</h2><p>IM80 v013では、既存正本を読んで描くだけではなく、新規キャラクターを候補として起こし、採用後に再利用可能な画像正本へ昇格させる流れを持ちます。</p></div><ol>{flow.map(([title, body], index) => <li key={title}><span className="mode-number">{String(index + 1).padStart(2, "0")}</span><div className="mode-illustration" aria-hidden="true"><span className={["sketch-icon","lock-icon","asset-icon","scene-icon"][index]} /></div><div><h3>{["候補を起こす","採用して正本化","正確な資料を組む","一枚ずつ描く"][index]}</h3><span className="mode-code">{title}</span><p>{body}</p></div></li>)}</ol></section>

      <section className="canon" id="canon"><div className="section-shell"><div className="section-overline"><span>03 / 正本と参照</span><span>REFERENCE</span></div><p className="section-tag">DUAL CANON</p><div className="section-title"><h2>画像正本だけでは、人物は生きない。</h2><p>見た目の再現には画像が要ります。自然な場面の再現には、行動の理由を持つテキストも要ります。両方を正本として管理します。</p></div><div className="canon-grid"><article><div className="canon-symbol" aria-hidden="true"><i /><i /><i /></div><span>012_CA / VISUAL CANON</span><h3>見えるものの正本</h3><ul><li>三面図・顔・体格</li><li>衣装とパーツ図</li><li>小物・道具・持ち方</li><li>場所・建築・光</li><li>明示採用された再利用可能画像</li></ul></article><article><div className="canon-symbol text-symbol" aria-hidden="true"><i /><i /><i /></div><span>LINKED TEXT CANON</span><h3>生き方の正本</h3><ul><li>性格・口調・癖</li><li>生活習慣と仕事</li><li>人物間の距離</li><li>世界の規則と文化</li><li>実在するlocatorとhashで結ぶ文章正本</li></ul></article></div><p className="canon-callout">生成画像は候補です。ユーザーが明示採用し、transfer / commitした時点で012_CAへ昇格できます。完成イベント絵、サムネ、単発イラストは標準では永続棚へ入れません。</p></div></section>

      <section className="section scale" id="scale"><div className="section-overline"><span>04 / 制作環境</span><span>DEPLOYMENT</span></div><p className="section-tag">DEPLOYMENT SCALE</p><div className="section-title"><h2>使う深さで、棚を変える。</h2><p>短い制作と、長期の世界運用を同じ棚構成に押し込めません。</p></div><div className="scale-grid"><article><span>CONTROL</span><h3>000_IC</h3><p>IM80の制御・resident棚です。DS90の000_C、BL90の000_BCとは並列Rootで、互いに内包しません。</p></article><article className="featured"><span>GATE + CANON</span><h3>011_G + 012_CA</h3><p>011_Gで画像Projectの読み順と境界を固定し、012_CAに採用済みの再利用画像正本だけを置きます。</p></article><article><span>TASK PACK</span><h3>019_* は必要時だけ</h3><p>イベント、特別企画、コラボなどの一時資料は019_*へ。ZERO STARTで空の019を先に作りません。</p></article></div><div className="advanced"><strong>さらに精度を狙う場合</strong><p>正確な三面図、キャラシート、表情、衣装パーツ、座標、文字、クリッピングはpromptだけで保証せず、テンプレートやdeterministic compositionを併用してください。</p></div></section>
    </main>
  );
}
