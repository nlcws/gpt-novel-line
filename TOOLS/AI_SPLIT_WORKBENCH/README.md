# AI Split Workbench

Chrome標準の分割表示で左側の参照ページを維持し、右側のAI作業先を切り替え、明示操作でタイトル・URL・選択テキストを対応先の入力欄へ追記する、独立した拡張機能です。自動送信は行いません。

## 保存版 / Archived submission

- **v1.0.2（2027-01-01 Chrome Web Store 審査提出版）** — 提出時点では審査待ち。審査合格・ストア公開を示すものではありません。
- [拡張機能ZIP](v1.0.2/ASW_extension_v1.0.2.zip) — Chrome Web Storeへ提出した版と同一の配布用ZIP。
- [展開済みソース](v1.0.2/extension/) — manifest、JavaScript、設定UI、アイコン、プライバシー方針。
- [提出準備一式](v1.0.2/TMP_AI_Split_Workbench_CWS_Submission_v001.zip) — 提出時の掲載素材・申告案・検証資料を原本のまま保存。準備段階の記述は歴史資料として保持。
- [SHA-256一覧](v1.0.2/SHA256SUMS.txt)
- [公開プライバシーポリシー（日本語・English）](https://ai-agent-operations.harmoniets.chatgpt.site/ai-split-workbench/privacy)

## 利用方法

デスクトップ版Chrome 155以降。ZIPを展開して chrome://extensions を開き、デベロッパーモードで展開済み拡張を読み込むことができます。オプションでW/S/Aの3つの呼び出し先を設定し、Alt+W / Alt+S / Alt+Aで切り替えます。転送内容を確認して許可を保存するとAlt+Qが使えます。分割解除用キーは chrome://extensions/shortcuts で手動登録してください。

転送先は対応するGoogle検索およびChatGPTページに限定されます。他のHTTPS URLは起動のみ。各サイトのUIやアカウントの状態によって入力の可否は異なります。個人のDot URL・認証情報は同梱していません。

本拡張はGoogle・OpenAIの公式製品ではありません。問い合わせ先：gpt_novel_line@proton.me。
