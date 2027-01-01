# v0445適用時の境界
旧拡張索引機能の互換・明示検査用。通常設計の必須工程ではない。v0445は登録済みタグを減らさず、設計の一次登録後に司書が知識層を整備する。旧記述の置換・削減を現行の通常運用に使わない。

# DS90 v0425 | 検証済み設計PACKからのタグ台帳自動生成

STATUS: CANDIDATE / INTERNAL DESIGN-TO-PKDB-HANDOFF PREPARATION

## 解消する負担

v0424の改稿時移管準備は、前版・現版PACKに加え、同じ情報を転記した前版・現版タグ台帳を利用者が準備する必要があった。設計さんが既に付与したタグを別台帳へ手入力し直す作業は不要とする。

## 実装

既存の `src/tools/ds90_pkdb_handoff.py prepare` に、次の**内部入力形式**を追加する。別の検索インターフェイスや外部登録システムは作らない。

```
python3 src/tools/ds90_pkdb_handoff.py prepare \
  --current-design-pack CURRENT.zip \
  --previous-design-pack PREVIOUS.zip \
  --source-prefix EXPLICIT_SHELF/EXPLICIT_SUBDIR \
  --source-role PRIMARY \
  --shelf-root MOUNTED_SHELVES \
  --db-root ISOLATED_DB \
  --pkdb-core PKDB_CORE_v012 \
  --out-dir NEW_OUTPUT_DIR
```

- 上記は内部処理例。SOURCEの配置先・SOURCEの役割は利用者または承認済みプロジェクト配置から明示し、Runtimeが勝手に決めない。
- 前版がない新規候補では `--previous-design-pack` を省略できる。既存タグの削除が必要なら旧版の検証済み根拠が必須。
- `--source-role` は既存DBのSOURCE ROLEが検証できる改訂では省略可能。ただし新規SOURCEに既定ROLEは与えない。
- 前版と現版の設計PACKを `DESIGN_PACK_INTAKE` で各々検証する。設計知識・話別使用関係を含む全SOURCE単位からタグを取得する。話カードの記載をタグの完全性根拠としない。
- 各SOURCEの候補パスは**明示された** `source-prefix` と検証済みメンバ名から構築する。現行棚に実体が存在することと、PACK内のSHAが一致することを確認する。
- 旧版の台帳は旧PACKの検証済みSOURCEとSHAから内部生成する。旧ファイルを現行棚へ書き戻さない。
- 旧タグの消去は旧PACK、現行PACK、現在のDBレコードのタグ・SHAが一致した場合に限る。旧版が欠け、DBに現版にないタグが残る場合はSTOP。追加だけなら従来の経路と同じ安全性を保つ。
- 完了時は未COMMITの `DESIGN_TAG_LEDGER.json`、 `VERIFIED_PACK_BINDING_AUDIT.json`、 `HANDOFF.json` と必要な場合に限り `PKDB_COMMIT_REQUEST.json` を作る。
- 旧方式の明示台帳・キュー指定は後方互換として残す。

## 許可されないこと・未達

- 000_CやCORE、現行ボリューム、作品正本へ書込まない。
- 配置先・ROLE・承認・正本状態・実際のSOURCEファイルを推測しない。
- COMMIT・正本採用・本番DBへのリアルタイム更新が成立したとは報告しない。
- 自然言語の設計入力から無根拠にタグを生成したことにはしない。タグは設計段階に付与された検証済み情報を使う。
- 前版が見つからない場合でも、欠落を成功へ置き換えない。

本機能は**同じタグを人間とAIが二度記帳する作業を削減する**。設計内容の網羅的な自動タグ生成や、変更のたびにPKDBへ自律同期する工程は別途検証が必要。
