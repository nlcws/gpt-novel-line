# v0445適用時の境界
旧拡張索引機能の互換・明示検査用。通常設計の必須工程ではない。v0445は登録済みタグを減らさず、設計の一次登録後に司書が知識層を整備する。旧記述の置換・削減を現行の通常運用に使わない。

# DS90 v0424 | 設計改稿タグの検証済み置換（移管前準備）

STATUS: CANDIDATE / EXISTING PKDB HANDOFF INTERNAL OPERATION

## 原因と修正範囲

既存の `ds90_pkdb_handoff.prepare()` は新タグと旧DBのSOURCEタグを無条件に和集合でまとめるため、v0423が検出した `tags_to_deactivate` が正式な移管準備に反映されなかった。

通常の追加ルートは変更しない。改稿でタグが変わったSOURCEに限り、完全検証済みの前版／現版設計PACKと、その全検索単位に対応する前版／現版台帳により、旧SOURCEのタグ全体を説明できた場合だけ、新タグ集合へ置換する。

## 入口と処理

新しい検索入口・K機能・DB COREは作らない。既存の移管準備処理 `ds90_pkdb_handoff.py prepare` に、内部オプション `--previous-design-pack`、`--current-design-pack`、`--previous-ledger` を同時指定する。現版台帳は既存 `--ledger`。通常の検索入口はこれまで通り `PROJECT_SEARCH` 一つ。

内部手順:

1. 前版／現版PACKを既存のDESIGN_PACK_INTAKEでそれぞれ実読・MANIFEST・SOURCE・タグ検証する。
2. 両版の設計事項・話別使用の差分をv0423エンジンで検出する。
3. 両版の設計SOURCE全体が、指定の台帳で完全に説明できることを確認する。カード記載は完全性条件にしない。
4. 対象SOURCEのパス、役割、バイトSHA、旧タグ全体と現行PKDB改訂先端が一致した場合だけ、改稿後のタグ集合に置換する。
5. PKDB CORE v012の既存スキーマ・増分検査を使って未COMMITの新改訂レコードを準備する。
6. MT00等の既存正式COMMIT権限と、採用・SOURCE配置の判断は一切変更しない。

## Fail closed

- 前版／現版PACKまたは台帳が欠落：STOP。
- 検索単位の一部だけ引き継いだ：STOP。
- 旧SOURCEに管理外タグが存在して、旧版の全タグが説明できない：STOP。
- SOURCEパス移動やSOURCE全体の退役：別の移管判断が必要。自動削除は禁止。
- SOURCEのSHA、タグの旧状態、ROLEが違う：STOP。
- 保全指定のSOURCEオブジェクトが変更された場合：既存 ingest 契約に従いSTOP。
- 既に同じ更新を反映した後に古い証拠を再利用：STOP。
- 候補・HOLD・未採用を正本として自動採用しない。COMMITしない。

## 認識すべき限界

今回の機能は `PKDB_COMMIT_REQUEST` の未COMMIT候補を作るまで。前版PACK・現版PACK・両版台帳と、現行SOURCEの所在が揃っていなければ動かない。日常設計中に自動で台帳を更新する機能や、ユーザー操作ゼロの即時同期が完成したとはみなさない。

必要性の確認なしに、000_Cに固定件数や現行タグ一覧を記載することは禁止。CORE、既存DB、作品正本、権限設定を今回変更しない。
