# v0445適用時の境界
旧拡張索引機能の互換・明示検査用。通常設計の必須工程ではない。v0445は登録済みタグを減らさず、設計の一次登録後に司書が知識層を整備する。旧記述の置換・削減を現行の通常運用に使わない。

# DS90 v0434 | 元SOURCEの未抽出箇所を設計判断から既存索引へつなぐ

STATUS: CANDIDATE / DESIGN-STAGE ONLY / NO DB COMMIT / NO HOST SEMANTIC AUTORUN

## 目的
v0433は元SOURCEの抽出漏れ候補を検出したが、設計ちゃんがその意味を判断した後に原文引用・参照元・識別を再入力する必要があった。v0434はその繰り返しを減らす。

## 一つの通常設計入力で処理する
- 設計結果 `DS90_DESIGN_OUTPUT_v001` に、**任意**の `source_review[]` を付加できる。利用者向けコマンドや検索入口は増やさない。
- `live-update --design-output` はv0433の実SOURCE監査を行い、各句に `fragment_key`（現在指定されたSOURCEバイト・locator・行・順番・句に結合した識別子）を付与する。
- 設計ちゃんがレビュー結果に基づき、`fragment_key` と判断だけを同じ設計出力に含める。あるいは、実読済み元SOURCEからの句を `quote` にそのまま記し、必要な場合だけ `source_ref` を添えて一回の設計結果で処理する。`quote` は監査の句に完全一致する必要がある。重複句は推測結合せず `fragment_key` を要求する。これはモデル自身の設計判断であり、機械が意味タグを自動推測するものではない。
- `decision=INDEX`: 設計ちゃんが `item_id`、`kind`、`design_state`、`tag_proposals` を決める。Runtimeは確認済みSOURCE句から `source_text` と `source_ref` を自動補完し、既存の `apply_design_output`／`_evidenced_facets` を通して候補索引へ反映する。
- `decision=DEFER`: 理由を記録し、未索引のまま残す。保留を採用済みタグや欠落なしへすり替えない。
- `decision=STRUCTURAL_ONLY`: 根拠と理由を伴う設計ちゃんの宣言として保管するだけ。機械は意味的な無関係性を証明しない。重要度による一括破棄は禁止。
- 一つの句を二重採用しない。既にタグ根拠を持つ句へ重複INDEXしない。既存アイテムのタグ修正はそのアイテム自体を変更する。明示RETIRE以外で他の設計事項は消さない。
- SOURCE実読・SHA・引用照合は省略しない。別資料、旧SOURCE、変造keyはSTOP。検査不合格なら出力一式を作らない。
- 監査結果 `DESIGN_SOURCE_COVERAGE_AUDIT.json` と同時に `DESIGN_SOURCE_REVIEW_RECONCILIATION.json` を出す。残る未検討句・保留・分類宣言を分け、**常にREVIEW_REQUIRED** を保持する。タグ付与完了／意味的網羅PASSを偽装しない。
- `source_review` 省略時は既存の設計結果取込とSOURCE監査を維持。SOURCE未指定で `source_review` のみある場合はSTOP。

## 不変条件
- DS90が意味を判断し、Runtimeは正確な根拠・識別・手順を支える。Runtimeを使うAIの二重記入を減らす。
- `PROJECT_SEARCH` は唯一の通常検索入口。PKDB・000_C・作品正本・外部ホスト権限・COMMIT経路は変更しない。
- 本実装は、AIによる全文の自動解釈・未抽出全件の自律採否・ホスト自動起動・本番DB即時反映を完成させたものではない。
