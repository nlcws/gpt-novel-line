import { publicCanonical } from "../../public-canonical";
import type { Metadata } from "next";
const canonical = publicCanonical("ai-agent-operations", "/ai-split-workbench/privacy");
export const metadata: Metadata = {
  title: "AI Split Workbench｜プライバシーポリシー / Privacy Policy",
  description: "AI Split Workbench v1.1.7（手動配布版）と v1.0.2（ストア審査提出版）が取り扱う情報、保存、転送、削除、限定利用に関する方針。Japanese and English.",
  alternates: {canonical}
};
export default function PrivacyPage() {
  return <main className="detail-page policy-page">
    <header className="contact-hero"><div className="contact-inner">
      <a className="contact-back" href="/">総合玄関へ戻る</a>
      <p className="contact-kicker">AI SPLIT WORKBENCH / PRIVACY POLICY</p>
      <h1>AI Split Workbench プライバシー方針</h1>
      <p className="contact-lead">対象：AI Split Workbench v1.1.7（手動配布）／ v1.0.2（ストア審査提出版）　｜　2027年1月1日</p>
      <p><a href="#v117-ja">v1.1.7 日本語</a> ／ <a href="#english">English v1.1.7</a> ／ <a href="#v102-ja">v1.0.2 日本語</a> ／ <a href="#v102-en">English v1.0.2</a></p>
      <p>適用版は拡張機能のバージョンをご確認ください。ストア審査提出中のv1.0.2の方針も引き続き掲載しています。</p>
    </div></header>
    <div className="detail-section policy-content">
      <section className="policy-card" id="v117-ja" lang="ja" aria-label="v1.1.7 プライバシー方針">
<h2>v1.1.7（手動配布版）</h2>
<h2>1. 利用目的</h2><p>この拡張機能は、Chromeの分割表示で参照ページと選んだAIを並べ、利用者の明示操作により参照情報を右側の対応サイトの入力欄へ追記するためのものです。独自のAIサーバー、分析、広告、追跡機能はありません。</p>
<h2>2. 取り扱う情報</h2><ul>
<li>設定時：登録された呼び出し先の表示名・起動URL・順序・キー割り当て、右クリックの表示項目、右タブ閉鎖設定、テキスト転送・撮影許可の状態、アクティブ側の枠の表示設定・色・太さ。</li>
<li>分割の操作時：現在のウィンドウ内のタブID・ウィンドウID・位置・分割の識別情報・URLなど、対象タブの確認に必要なメタデータ。</li>
<li>色枠表示：分割ペアの位置・アクティブ状態とページURLを確認し、描画だけを行います。既存許可サイト以外はユーザーが個別または全通常Webサイトへの任意ホスト権限を付与した場合に限ります。色枠の処理ではページ内容・選択文・画像を読み取りません。Chrome標準操作も変更しません。</li>
<li>転送時：利用者がショートカットまたは右クリックメニューで明示的に実行した場合に限り、指定された左側ページのタイトル、URL、選択した文章を取得します。撮影の許可が有効で、利用者が撮影を実行した場合に限り左側の表示範囲のPNGを取得し、拡張機能の確認画面で表示します。URLのユーザー名・パスワード部分は転送文から除きますが、クエリやフラグメントは含まれる場合があります。</li>
</ul><p>選択した文章、URL、スクリーンショットには、個人情報、私的な通信、機密情報などが含まれる場合があります。本拡張はそれらを分類・分析するものではありません。対象と内容を確認してから使用してください。ログイン情報、Cookie、パスワード保管庫やWeb履歴全体を収集する機能はありません。</p>
<h2>3. 保存と共有</h2><p>設定はChromeのローカルストレージに、再利用対象のタブIDと起動URL、一時的な色枠の描画対象タブIDはChromeのセッションストレージに保存します。Chromeの同期ストレージは使用しません。転送本文とスクリーンショットを拡張機能の履歴として保存することはありません。撮影の確認画面用のテキスト・画像は一時的にメモリで保持され、終了時または5分で無効になります。明示操作でPNGを端末に保存したり、OSのクリップボードへ画像・テキストをコピーできます。入力欄への追記ができない場合は利用者の操作に沿ってブラウザのクリップボードまたは手動貼付欄を使います。</p>
<p>本拡張が利用者データを開発者のサーバーに送信することはありません。転送文は、利用者が明示的に選んだ同一分割ペアの右側にある対応AIサイト（Google検索、ChatGPT、Grok、Claude、Gemini）だけに入力します。画像は利用者の明示操作でクリップボードにコピーするか端末にPNGとして保存します。拡張機能から画像の直接添付・アップロードは行いません。利用者がAIへ貼り付け・添付する場合は、そのサービスが画像を処理することがあります。本拡張は送信ボタンを押しません。ただし、対象サイトは入力中の内容をそのサイトの機能・規約・プライバシー設定に従って処理する場合があります。各AIサービスの利用条件とプライバシー方針をご確認ください。</p>
<h2>4. 管理と削除</h2><p>テキスト転送とスクリーンショット取得の許可はオプションから別々に解除できます。色枠のON/OFFや色・太さの変更、任意で付与した追加ホスト権限の解除も可能です。呼び出し先・設定はオプションで変更または初期化し、保存できます。拡張機能の削除によりChromeが管理する拡張機能の設定ストレージを削除できます。保存したPNG、AIサービスに送信済みの内容やOSのクリップボードは、本拡張を削除しても消去されません。個別サービスやOSの機能で管理してください。</p>
<h2>5. Chromeウェブストアの限定利用</h2><p>本拡張がChrome APIから受け取る情報の利用は、Limited Use（限定利用）要件を含むChrome Web Store User Data Policyに従います。利用者データの販売、広告への利用、独自の学習・プロファイリングは行いません。</p>
<h2>6. お問い合わせ</h2><p>開発・運営：GPT小説執筆ライン（gpt_novel_line）<br />連絡先：<a href="mailto:gpt_novel_line@proton.me">gpt_novel_line@proton.me</a></p>
      </section>
      <section className="policy-card" id="english" lang="en" aria-label="v1.1.7 Privacy policy">
<h2>AI Split Workbench Privacy Policy</h2><p>Version 1.1.7 · January 1, 2027</p>
<h2>Purpose</h2><p>The extension opens a user-selected assistant beside a reference page in native Chrome Split View and, on an explicit user action, appends reference information to the supported assistant's draft. It has no independent AI backend, analytics, advertising or tracking.</p>
<h2>Data handled</h2><p>The extension handles user-defined destination names, URLs, order, key assignments, context-menu visibility settings, close preferences, and separate text-transfer and screenshot consents, and active-pane indicator visibility, colors and width. It accesses tab metadata in the current window to identify and manage the actual split pair. To draw the active-pane indicator it checks the selected tab and its URL, and only adds a visual overlay; this indicator does not read page contents, selection or images or change browser navigation. Extra host access is optional and must be granted explicitly, either per site or for normal HTTP/HTTPS sites. On explicit keyboard or context-menu actions it reads only the requested reference information: page title, URL and/or user-selected text. When screenshot consent is enabled and the user explicitly invokes capture, it obtains a PNG of the left visible area subject to viewport verification and presents it in an extension-owned preview. URL username/password components are removed from the outgoing draft; query strings and fragments may remain. Selected content, URLs and screenshots can include personal communications, confidential or sensitive information. The extension does not classify such content. It does not harvest cookies, credentials, the password manager or the browser's full history.</p>
<h2>Storage and transfer</h2><p>Preferences are kept in Chrome local extension storage; reusable tab IDs, launch URLs and the current indicator tab ID are kept in session storage. Chrome sync storage is not used. No transcript or screenshot archive is maintained by the extension. Preview text and images are kept temporarily in memory and invalidated on close or after five minutes. The user may explicitly copy text or PNG to the clipboard or save a PNG locally. If insertion is unavailable, the extension may copy the payload to the clipboard or show a manual-copy panel. No developer-operated server receives this data. The payload is inserted only into the supported right-hand website selected by the user (Google Search, ChatGPT, Grok, Claude or Gemini). Images are only copied to the clipboard or saved locally as PNGs on explicit user action. The extension does not attach or upload images directly. When the user manually pastes or attaches an image, the destination service may process it. The extension does not activate that site's Send button. A destination site may process draft content under its own terms and privacy settings.</p>
<h2>Control and removal</h2><p>Text-transfer and screenshot consent can be withdrawn separately in Options. The indicator can be turned off and customized, and the optional additional host permissions can be revoked. Settings can be edited or reset and saved; removing the extension clears Chrome-managed extension storage. Locally saved PNGs, clipboard contents and data already sent to separate AI services are managed independently by the user and those services.</p>
<h2>Limited Use</h2><p>The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements. The extension does not sell user data or use it for advertising, independent model training, or profiling.</p>
<h2>Contact</h2><p>Publisher: GPT Novel Line (gpt_novel_line)<br /><a href="mailto:gpt_novel_line@proton.me">gpt_novel_line@proton.me</a></p>
      </section>
      <section className="policy-card" id="v102-ja" lang="ja" aria-label="v1.0.2 プライバシー方針">
<h2>v1.0.2（ストア審査提出版）</h2>

<h2>1. 利用目的</h2><p>この拡張機能は、Chromeの分割表示で参照ページと選んだAIを並べ、利用者の明示操作により参照情報を右側の対応サイトの入力欄へ追記するためのものです。独自のAIサーバー、分析、広告、追跡機能はありません。</p>
<h2>2. 取り扱う情報</h2><ul>
<li>設定時：3枠の表示名と起動URL、右タブ閉鎖設定、転送許可の状態。</li>
<li>分割の操作時：現在のウィンドウ内のタブID・ウィンドウID・位置・分割の識別情報・URLなど、対象タブの確認に必要なメタデータ。</li>
<li>転送時：利用者がAlt+Qまたは拡張機能のボタンで明示的に実行した場合に限り、左側ページのタイトル、URL、選択した文章を取得します。URLのユーザー名・パスワード部分は転送文から除きますが、クエリやフラグメントは含まれる場合があります。</li>
</ul><p>選択した文章やURLには、個人情報、私的な通信、機密情報などが含まれる場合があります。本拡張はそれらを分類・分析するものではありません。対象と内容を確認してから使用してください。ログイン情報、Cookie、パスワード保管庫やWeb履歴全体を収集する機能はありません。</p>
<h2>3. 保存と共有</h2><p>設定はChromeのローカルストレージに、再利用対象のタブIDと起動URLはChromeのセッションストレージに保存します。Chromeの同期ストレージは使用しません。転送本文を拡張機能の履歴として保存することはありません。入力欄への追記ができない場合は利用者の操作に沿ってブラウザのクリップボードまたは手動貼付欄を使います。</p>
<p>本拡張が利用者データを開発者のサーバーに送信することはありません。転送文は、利用者が明示的に選んだ同一分割ペアの右側にある対応AIサイトだけに入力します。本拡張は送信ボタンを押しません。ただし、対象サイトは入力中の内容をそのサイトの機能・規約・プライバシー設定に従って処理する場合があります。各AIサービスの利用条件とプライバシー方針をご確認ください。</p>
<h2>4. 管理と削除</h2><p>転送許可はオプションからいつでも解除できます。呼び出し先・設定はオプションで変更または初期化し、保存できます。拡張機能の削除によりChromeが管理する拡張機能の設定ストレージを削除できます。AIサービスに送信済みの内容やOSのクリップボードは、本拡張を削除しても消去されません。個別サービスやOSの機能で管理してください。</p>
<h2>5. Chromeウェブストアの限定利用</h2><p>本拡張がChrome APIから受け取る情報の利用は、Limited Use（限定利用）要件を含むChrome Web Store User Data Policyに従います。利用者データの販売、広告への利用、独自の学習・プロファイリングは行いません。</p>
<h2>6. お問い合わせ</h2><p>開発・運営：GPT小説執筆ライン（gpt_novel_line）<br />連絡先：<a href="mailto:gpt_novel_line@proton.me">gpt_novel_line@proton.me</a></p>

      </section>
      <section className="policy-card" id="v102-en" lang="en" aria-label="v1.0.2 Privacy policy">
<h2>AI Split Workbench Privacy Policy</h2><p>Version 1.0.2 · January 1, 2027</p>
<h2>Purpose</h2><p>The extension opens a user-selected assistant beside a reference page in native Chrome Split View and, on an explicit user action, appends reference information to the supported assistant's draft. It has no independent AI backend, analytics, advertising or tracking.</p>
<h2>Data handled</h2><p>The extension handles user-defined slot names and URLs, close preferences and transfer consent. It accesses tab metadata in the current window to identify and manage the actual split pair. On an explicit transfer command it reads the left page's title, URL and user-selected text. URL username/password components are removed from the outgoing draft; query strings and fragments may remain. Selected content can include personal communications, confidential or sensitive information. The extension does not classify such content. It does not harvest cookies, credentials, the password manager or the browser's full history.</p>
<h2>Storage and transfer</h2><p>Preferences are kept in Chrome local extension storage; reusable tab IDs and launch URLs are kept in session storage. Chrome sync storage is not used. No transcript archive is maintained by the extension. If insertion is unavailable, the extension may copy the payload to the clipboard or show a manual-copy panel. No developer-operated server receives this data. The payload is inserted only into the supported right-hand website selected by the user. The extension does not activate that site's Send button. A destination site may process draft content under its own terms and privacy settings.</p>
<h2>Control and removal</h2><p>Transfer consent can be withdrawn in Options. Settings can be edited or reset and saved; removing the extension clears Chrome-managed extension storage. Clipboard contents and data already sent to separate AI services are managed independently by the user and those services.</p>
<h2>Limited Use</h2><p>The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements. The extension does not sell user data or use it for advertising, independent model training, or profiling.</p>
<h2>Contact</h2><p>Publisher: GPT Novel Line (gpt_novel_line)<br /><a href="mailto:gpt_novel_line@proton.me">gpt_novel_line@proton.me</a></p>
      </section>
      <p><a href="/ai-split-workbench">AI Split Workbench 配布ページ</a> / <a href="/contact">お問い合わせ</a> / <a href="/">総合玄関へ戻る</a></p>
    </div>
  </main>;
}
