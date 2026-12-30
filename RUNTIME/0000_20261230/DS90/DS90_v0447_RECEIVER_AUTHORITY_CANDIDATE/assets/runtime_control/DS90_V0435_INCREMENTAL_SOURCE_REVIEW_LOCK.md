# v0445適用時の境界
旧拡張索引機能の互換・明示検査用。通常設計の必須工程ではない。v0445は登録済みタグを減らさず、設計の一次登録後に司書が知識層を整備する。旧記述の置換・削減を現行の通常運用に使わない。

# DS90 v0435 | 設計SOURCEレビューの継続・判断再利用

STATUS: CANDIDATE / DESIGN-STAGE ONLY / NO DB COMMIT / NO SEMANTIC AUTO-APPROVAL

## 目的

v0434の`source_review[]`で、設計さんは実読したSOURCE句の採否・タグを判断できる。しかし、候補SOURCEを複数ラリーで検討すると、INDEX以外のDEFER/STRUCTURAL_ONLY判断、SOURCE結合情報、前回の未判断箇所を毎回調べ直す必要があった。v0435はRuntime側がその反復事務を減らす。

## 通常の設計作業の内部で行うこと

- **新しい利用者向け検索入口は作らない。** 従来の`live-update --design-output`と、既存の`DESIGN_WORKSPACE.json`を利用する。プロジェクト内の検索は従来どおり`PROJECT_SEARCH`一つ。
- 設計さんがSOURCEを実読・判断し、通常の設計結果に任意の`source_review[]`を含める。`INDEX`/`DEFER`/`STRUCTURAL_ONLY`の意味判断は設計さんが担う。機械は意味タグを勝手に生成しない。
- SOURCEレビューを行ったワークスペースは、同じファイル内に`source_review_journal`を含む。確定したタグではなく、**未COMMIT・候補段階のレビュー判断記録**である。
- `INDEX`のみならず、`DEFER`（理由あり）と`STRUCTURAL_ONLY`（理由あり）も維持する。変更された判断は履歴を保持する。同一判断の再送はNOOPとして扱う。
- SOURCEと設計事項を結ぶSHA付き`item_bindings`を保持し、次の設計出力で同じタグと引用を再入力させない。SHELF上の実SOURCEバイトと一致する場合にだけ再監査へ使用する。旧ワークスペースで根拠結合が欠ける事項は推測で結び付けない。
- 作業中SOURCEを再読し、未判断句を`DESIGN_SOURCE_REVIEW_NEXT.json`に上位最大64件返す。残件数・DEFER件数・構造判断件数・古い判断件数を分ける。確認済みINDEXは現在の作業索引の内容と根拠が一致する場合にだけ処理済みとみなす。
- 次の設計判断が必要なら、設計さん自身が再び原SOURCEを読み、未判断箇所を意味的に評価する。連続した内部処理は許可されるが、ホストがモデルを自動再起動する機能やバックグラウンド処理が導入されたと解釈してはならない。

## 安全性・旧版互換

- SOURCE SHAが変わったとき、旧判断を現行根拠として流用しない。旧履歴は保持できるが現在の検索・監査上は未処理として返す。
- SOURCE SHAが変更され、同SOURCEに由来する有効タグがまだ作業索引にある場合、設計事項の明示更新またはRETIREがない限り**STOP**。古いタグを有効なPROJECT_SEARCH候補として出し続けない。
- 旧INDEX事項が明示的にRETIREされた、または根拠に一致しなくなった場合は処理済みとみなさない。INDEXからDEFERへの変更を曖昧に行うことは不可。必要なら設計事項自体を明示修正・撤回する。
- HASH、project_key、stage revision、SOURCE locatorの不一致はSTOP。古い決定から現在の正本性・SOURCEの現行性を推定しない。
- 純粋な従来のv0433/v0434入力はそのまま受け付ける。`source_review`を使わない旧フローへ追加の入力・出力を強制しない。
- 機械が検出する句の未処理数は「意味的な全情報の未タグ数」と同じではない。`pending_total=0`でも**REVIEW_REQUIRED**であり、意味的網羅性は未証明。
- `PROJECT_SEARCH`の既存ワークスペース形式は維持し、journalはオプションの付加情報である。検索結果の正本/候補区分は変えない。
- **NO DB COMMIT**: PKDB CORE、000_C、SOURCE正本、登録権限、SOURCE配置判断は変更しない。既存`PROJECT_SEARCH`のホスト側継続実行も未実装。

## 実運用で測ること

1. 複数回の設計判断で重複レビューを減らせるか
2. DEFER/HOLDが次回の設計・検索で失われないか
3. SOURCE更新や撤回で古い「確認済み」を残さないか
4. AIがタグ文・原引用・参照先を何度も手書きしないか
5. 広い設計SOURCEで有益なタグの選定品質が上がるか（機械PASSと分離して評価）

## v0437 replay guard (candidate)
同一INDEXの再送は、現行項目のkind・design_state・正規化したfacet evidenceが一致し、許容された入力形状の場合に限ってNOOP。異なるタグ・状態・種別は、既存の明示的な設計項目更新/RETIRE経路へ戻す。追加の検索入口、DB書込、制御棚変更は行わない。同一DEFER/STRUCTURAL_ONLY再送でも未定義フィールドを黙認しない。
