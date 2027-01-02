# AI Split Workbench

Chrome標準の分割表示で左側の参照ページを維持し、右側のAI作業先を切り替え、明示操作でタイトル・URL・選択テキストを対応先の入力欄へ追記する独立した拡張機能です。画面のPNGを確認してコピー・保存することもできます。**自動送信・画像の直接添付は行いません。**

## 現行公開版 / Current release

**v1.1.7（2027-01-02 ストア一般公開）** — ストア版と手動配布版の現行バージョンです。

- [Chromeウェブストアから追加](https://chromewebstore.google.com/detail/ai-split-workbench/gojondaidcbodadogehehoijccapcclm)

- [拡張機能ZIP（v1.1.7）](v1.1.7/TMP_AI_Split_Workbench_v1.1.7.zip) — 原本をバイト同一のまま収録。
- [展開済みソース](v1.1.7/extension/) / [同梱README](v1.1.7/extension/README.txt) / [SHA-256一覧](v1.1.7/SHA256SUMS.txt) / [模擬試験ソース](v1.1.7/validation/)
- [公開サイト・使い方・直接配布](https://nlcws.github.io/gpt-novel-line/ai-agent-operations/ai-split-workbench/)
- [プライバシー方針 v1.1.7（日本語）](https://nlcws.github.io/gpt-novel-line/ai-agent-operations/ai-split-workbench/privacy/#v117-ja) / [English](https://nlcws.github.io/gpt-novel-line/ai-agent-operations/ai-split-workbench/privacy/#english) / [版別同梱方針](v1.1.7/extension/privacy.html)

ZIPの SHA-256：`807a2ce72a9ae4770c1f78e4c02d5270981d22beaba8344f72bf3f39186707b3`（45,545 bytes）

### 利用方法

- デスクトップ版Chrome 155以降。ストアからの追加を推奨します。手動導入する場合はZIPを展開し、`chrome://extensions` を開いてデベロッパーモードから manifest.json のあるフォルダを読み込みます。旧版との同時有効化はキー競合を招くため避けてください。手動版の設定はストア版へ自動移行されるとは限りません。
- 呼び出し先は追加・削除・並べ替えが可能。初期登録はGoogle検索、Dot（ユーザー自身のURL設定が必要）、ChatGPT、Grok、Claude、Gemini。Alt+W/S/A は任意の3枠に設定できます。ツールバーアイコンは操作パネルを開きます。
- 左側をアクティブにして、右クリックメニューまたはキー操作でURLのみ、選択テキストのみ、URL＋選択テキスト、画像、3点一括を準備できます。テキスト・画像取得の同意は別々で初期OFFです。対応先の入力欄を特定できなければ手動コピーに切り替えます。
- 画像は拡張の確認画面で確認してからコピー・PNG保存できます。AIへの添付は利用者が手動で行います。
- アクティブ側の色枠・右クリック4項目・右タブの閉鎖（解除時と切替成功時）は初期ON。未送信・未保存の入力を残したい場合は閉鎖設定をOFFにしてください。保存済み設定は維持します。色枠は許可されたページのみ表示され、任意ホスト権限は利用者が選択します。
- Alt+Qの新しい割当は「URL＋選択テキストを転送（従来の Alt+Q）」。旧版の「拡張機能を有効にする」に割当が残る場合は `chrome://extensions/shortcuts` で解除・再登録してください。追加キー・分割解除キーも任意に手動設定できます。

テキスト自動追記の対象は対応するGoogle検索、ChatGPT（チャット・Dot・GPTs・Project）、Grok、Claude、Geminiです。その他のHTTPS URLは起動のみ。個人Dot URLや認証情報は同梱していません。各サイトのUIやアカウントの状態によって入力の可否は異なります。実際の入力内容を確認してから送信してください。

### 検証範囲

- 模擬試験：設定・転送・分割制御50件、入力欄アダプタ31件、画像確認画面5件、計86件PASS。JavaScript構文、ZIP整合、展開ソースのバイト一致を確認。
- v1.1.7の利用者実機画面（2027-01-01）でGrok・Claude・Geminiの新規チャット入力欄にタイトル・URLが入ったことを確認。ClaudeにはCHK（追記結果要確認）の表示が残ります。従来版では画像コピーと手動貼付も確認済み。
- 全サイト・全アカウント・全OS・既存会話・全UI操作の動作保証ではありません。ZIP内READMEは生成当時の検査・公開状態の記録として一切変更していません。本ページを現在の配布状態の案内とします。

## 保存版 / Archived submission

- **v1.0.2（2027-01-01 Chrome Web Store 審査提出版）** — 初回ストア公開版。現在はv1.1.7へ更新済み。
- [拡張機能ZIP](v1.0.2/ASW_extension_v1.0.2.zip) — Chrome Web Storeへ提出した版と同一の配布用ZIP。
- [展開済みソース](v1.0.2/extension/) — manifest、JavaScript、設定UI、アイコン、プライバシー方針。
- [提出準備一式](v1.0.2/TMP_AI_Split_Workbench_CWS_Submission_v001.zip) — 提出時の掲載素材・申告案・検証資料を原本のまま保存。準備段階の記述は歴史資料として保持。
- [SHA-256一覧](v1.0.2/SHA256SUMS.txt)
- [プライバシー方針 v1.0.2（日本語）](https://nlcws.github.io/gpt-novel-line/ai-agent-operations/ai-split-workbench/privacy/#v102-ja) / [English](https://nlcws.github.io/gpt-novel-line/ai-agent-operations/ai-split-workbench/privacy/#v102-en) / [版別同梱方針](v1.0.2/extension/privacy.html)


本拡張はGoogle・OpenAI・xAI・Anthropicの公式製品ではありません。問い合わせ先：gpt_novel_line@proton.me。
