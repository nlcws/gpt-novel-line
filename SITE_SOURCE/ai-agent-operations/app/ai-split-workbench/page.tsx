import { publicCanonical } from "../public-canonical";
import type { Metadata } from "next";
const origin = "https://ai-agent-operations.harmoniets.chatgpt.site";
const canonical = publicCanonical("ai-agent-operations", "/ai-split-workbench");
const download = "/ai-split-workbench/downloads/ASW_extension_v1.1.7.zip";
const previousDownload = "/ai-split-workbench/downloads/ASW_extension_v1.0.2.zip";
const store = "https://chromewebstore.google.com/detail/ai-split-workbench/gojondaidcbodadogehehoijccapcclm";
const source = "https://github.com/nlcws/gpt-novel-line/tree/main/TOOLS/AI_SPLIT_WORKBENCH";
const sha = "807a2ce72a9ae4770c1f78e4c02d5270981d22beaba8344f72bf3f39186707b3";
export const metadata: Metadata = {
 title: "AI Split Workbench｜複数のAIを隣に呼び出すChrome拡張",
 description: "左に作業ページ、右に検索AI・ChatGPT・Dot・Grok・Claude・Gemini。右側を切り替え、URL・選択テキスト・スクリーンショットを扱う無料のChrome拡張。",
 alternates: {canonical},
 openGraph: {title:"AI Split Workbench",description:"左に資料、右にAI。分割表示で作業を続けるためのChrome拡張。",url:canonical,images:[{url:origin+"/_asw-assets/workbench-promo.png",width:440,height:280}]},
 twitter:{card:"summary_large_image",images:[origin+"/_asw-assets/workbench-promo.png"]}
};
export default function WorkbenchPage() {
 return <main className="detail-page contact-page asw-page">
  <header className="contact-hero"><div className="contact-inner">
   <a className="contact-back" href="/">総合玄関へ戻る</a>
   <div className="asw-hero-grid">
    <div>
     <p className="contact-kicker">BROWSER TOOL / 無料配布</p>
     <h1>AI Split Workbench</h1>
     <p className="contact-lead">左に仕事。右に、いま必要なAI。</p>
     <p>調べ物や原稿を開いたまま、隣でGoogle検索、ChatGPT、Dot、Grok、Claude、Geminiなどを切り替える。複数のAIを使い分けるため、自分の作業環境から生まれた小さなブラウザ拡張です。</p>
     <div className="asw-actions"><a className="contact-primary" href={store}>Chromeウェブストアから追加</a><a className="asw-secondary" href={download} download>v1.1.7 ZIPをダウンロード</a><a className="asw-secondary" href={source}>GitHubでソースを見る</a></div>
     <p className="contact-small">Chrome 155以降（デスクトップ）・無料・45,545 bytes</p>
     <p className="asw-status">Chromeウェブストア：v1.1.7 一般公開済み（2027年1月2日）。手動配布ZIPも同じ版です。</p>
    </div>
    <img className="asw-promo" src="/_asw-assets/workbench-promo.png" alt="左に資料、右にAIを並べるAI Split Workbenchのイメージ" width="440" height="280"/>
   </div>
  </div></header>
  <div className="detail-section policy-content">
   <section className="policy-card">
    <h2>作業中のタブを閉じずに切り替える</h2>
    <div className="asw-features">
     <div><h3>自由に登録できる呼び出し先</h3><p>Google検索、ChatGPT、Dot、Grok、Claude、Geminiの6枠を初期登録。Dotだけは自分のURLを設定します。表示名・HTTPS URL・並び順を変更でき、W/S/Aの3つのキーも好きな枠へ割り当てられます。</p></div>
     <div><h3>右側だけを切り替える</h3><p>Chrome標準の分割表示を活用。左の参照ページを残したまま右を切り替え、古い右タブを閉じるか残すかを設定できます。アクティブ側には色枠も表示できます。</p></div>
     <div><h3>欲しい情報だけを渡す</h3><p>ページ名・URL・選択した文章を対応するAIの入力欄へ。画像は左の表示範囲のスクリーンショットをプレビューし、コピーまたはPNG保存。右クリック・ショートカットで選べます。自動送信・画像の自動添付はしません。</p></div>
    </div>
   </section>
   <section className="policy-card">
    <h2>インストール</h2>
    <p><a href={store}>Chromeウェブストア</a>から追加する方法が簡単です。追加後はオプションで呼び出し先・許可・キーを確認してください。既存の手動版を使用中の場合は、キー競合を避けるため旧版を無効にしてください。手動版の設定はストア版に自動移行されるとは限りません。</p>
    <h3>ZIPから手動導入する場合</h3>
    <ol className="asw-steps"><li>上のZIPをダウンロードし、任意のフォルダに解凍します。</li><li>Chromeのアドレス欄で <code>chrome://extensions</code> を開きます。</li><li>「デベロッパー モード」を有効にし、「パッケージ化されていない拡張機能を読み込む」で <code>manifest.json</code> が直下にある解凍先フォルダを選択します。</li><li>拡張機能のオプションを開き、必要なら呼び出し先・キー割り当て・色枠・閉じ方を変更して保存します。URLやテキストの転送、スクリーンショットの取得は、それぞれ情報の取り扱いを確認して許可を有効にし、保存してください。</li></ol>
    <p>既存の手動版とキーが競合しないよう、試す間は旧版を無効にしてください。手動導入版はストアの自動更新対象ではありません。検証・更新は利用者自身で行ってください。信頼できる配布元のファイルだけを読み込んでください。</p>
   </section>
   <section className="policy-card">
    <h2>ショートカット</h2>
    <dl className="asw-keys">
     <div><dt><kbd>Alt + W</kbd></dt><dd>W枠：Google検索（初期設定）</dd></div>
     <div><dt><kbd>Alt + S</kbd></dt><dd>S枠：Dot（自分のURLを設定）</dd></div>
     <div><dt><kbd>Alt + A</kbd></dt><dd>A枠：ChatGPT（初期設定）</dd></div>
     <div><dt><kbd>Alt + Q</kbd></dt><dd>左側の参照情報を現在の右側AIへ転送</dd></div>
     <div><dt><kbd>Alt + X</kbd></dt><dd>分割解除（手動割当の例）</dd></div>
    </dl>
    <p>キーの競合がある場合は <code>chrome://extensions/shortcuts</code> で変更できます。URLのみ・選択テキストのみ・撮影・3点一括・分割解除の追加キーは手動で割り当ててください。旧版でAlt+Qが「拡張機能を有効にする」に残っている場合は解除し、「URL＋選択テキストを転送」に割り当て直します。</p>
   </section>
   <aside className="contact-caution"><strong>利用範囲・注意点</strong><p>入力欄へのテキスト転送は対応するGoogle検索・ChatGPT系（Dot等を含む）・Grok・Claude・Geminiの画面に限ります。その他のHTTPS URLは呼び出し専用。入力欄を特定できない場合や追記結果を確認できない場合があります。スクリーンショットの画像はコピーして手動で貼り付けるかPNG保存します。色枠は許可済みサイトで表示し、追加のサイトアクセスは利用者の任意許可が必要です。右クリック4項目・色枠・右タブ閉鎖は初期ONです。閉鎖時は未送信の入力を失う場合があるため保持したい場合はOFFにしてください。データ取得の許可は初期OFFです。開発者独自のサーバー・広告・追跡はありませんが、転送先のサービスは入力内容を各自の規約に沿って処理する場合があります。個人情報・機密情報の取り扱いに注意してください。</p></aside>
   <section className="policy-card">
    <h2>配布物と確認情報</h2>
    <p><strong>v1.1.7</strong>：ストア・手動配布の現行版。手動配布ZIPには個人専用URLを含みません。</p>
    <p>確認範囲：Chrome API等の模擬試験86件PASS。利用者のChromeでGrok・Claude・Geminiの新規入力欄へのタイトルとURLの追記を確認（Claudeは確認表示「CHK」が残る場合あり）。各社の全画面・全操作の実機動作は未検証です。</p>
    <p>旧版：<a href={previousDownload}>v1.0.2 ZIP（初回ストア版、29,396 bytes）</a>も履歴として保持します。</p>
    <p>SHA-256 <code className="asw-hash">{sha}</code></p>
    <p><a href={store}>Chromeウェブストア</a> ／ <a href={download}>拡張機能ZIP</a> ／ <a href={source}>GitHub（ソース・提出準備資料・版履歴）</a> ／ <a href="/ai-split-workbench/privacy">プライバシーポリシー（日英）</a></p>
    <p>Google・OpenAI・Anthropic・xAIの公式製品ではありません。各AIサービスの利用条件・利用枠・料金は別です。</p>
    <p><a href="/contact">お問い合わせ</a></p>
   </section>
  </div>
 </main>;
}
