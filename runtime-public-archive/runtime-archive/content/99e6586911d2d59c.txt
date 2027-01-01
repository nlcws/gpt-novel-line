# 構成工房 Runtime 自己改修・リリース契約 v003

STATUS: CURRENT / USER_AUTHORIZED_FORMAL_RELEASE_KC90_RUNTIME_V001

- 2026-12-07、ユーザーは構成工房RuntimeをKC90_RUNTIME_v001として正式リリースすることを明示許可した。この許可はRuntime本体とそのリリース証拠に適用する。Project UI添付差替、000_KC/他Project棚の更新、PKDB COMMIT、他Runtime改修、外部書込みは別操作として扱う。
- 今回の主目的はRuntime製造・改修・検証の責務を育てること。Project構成の設計と接続はそれに従属するサービス。
- 新規Runtimeのspecが明示されていないときは、任意の事業ロジックを創作して完成とするのではなく、起動可能な検査雛形に留める。必要要件はユーザー/正本のSOURCEへ戻る。
- Project構成は外部profileで定義し、工房本体のコードに個別Project固有の棚、版番号、役割を固定しない。
- ROBUSTNESS AUDIT v002は独立所有の文書として原文ZIPを保持。監査の実装と監査規約を同一視しない。
- `PASS` は具体的な検査の実行とその結果のみ。外部再現・意味評価・ユーザー採用の未検証を残す。
- 無変更棚と改修棚を明確に分け、アップデート候補をコピーだけで本番反映しない。
