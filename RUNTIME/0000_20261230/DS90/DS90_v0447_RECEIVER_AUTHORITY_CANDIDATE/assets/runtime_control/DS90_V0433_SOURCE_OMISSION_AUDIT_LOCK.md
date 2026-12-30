# v0445適用時の境界
旧拡張索引機能の互換・明示検査用。通常設計の必須工程ではない。v0445は登録済みタグを減らさず、設計の一次登録後に司書が知識層を整備する。旧記述の置換・削減を現行の通常運用に使わない。

# DS90 v0433 | 元SOURCE全体と設計事項の抽出漏れ監査

STATUS: CANDIDATE / DESIGN-STAGE ADVISORY / NO HOST AUTO-EXECUTION / NO PKDB COMMIT

## 問題と目的

v0431は各 `DS90_DESIGN_OUTPUT_v001.items[].source_text` 内のタグ根拠を監査したが、設計元SOURCEに存在していて `items[]` へ一度も抽出されなかった事実を検出できなかった。

v0433は既存の `live-update --design-output` の内部へ、任意の**実SOURCE全文**と現在の設計結果を照合する監査を追加する。設計ちゃんがSOURCEを正しく抽出したかを検討するための一覧を同時に出す。新しい検索入口・手作業台帳は作らない。

## 使用と根拠

- PROJECT_SEARCH／K04等で現在のSOURCEを解決・実読した場合、既存の `live-update` へ内部引数 `--source-root <CURRENT_SHELF_ROOT> --source-locator <relative/source.md>` を渡せる。複数資料も同じ引数を繰り返せる。通常利用者に指定を求める操作ではない。
- これらの引数がなければv0432互換のまま動き、全文監査は **NOT_RUN_NO_SOURCE_BINDING** と表示する。「監査なし＝漏れなし」とはしない。
- 呼び出し元が現在SHELFと確認したrootとlocatorについて、実バイトを既存の `shelf_bytes` で直接読取る。**指定されたrootが実際に現行SHELFかどうかはこの検査器だけでは証明しない。**存在しないファイル、SHELF外パス、シンボリックリンク、非UTF-8はSTOPする。スナップショットSHAが `source_sha256_by_locator` に明示されていれば実読SHAと一致を必須とする。
- `items[]` のUPSERT `source_text` が該当資料の実バイト内に完全一致することを必須とし、証拠のない設計本文はSTOPする。複数資料に同じ文がある場合は `source_ref` （SHELF相対locator）で参照元を明示しなければSTOPする。単一資料で一意なら自動結合する。
- `items[]` のRETIREは新事実のSOURCE結合を求めない。

## 監査結果

同じ出力ディレクトリに `DESIGN_SOURCE_COVERAGE_AUDIT.json` を出す。

- `UNINDEXED_SOURCE_FRAGMENT`：元SOURCEの句・行が、抽出された設計事項の根拠本文に現れない。
- `EXTRACTED_BUT_TAG_UNWITNESSED`：設計事項はあるが、その句の内部にタグ根拠引用がない。
- `LOCAL_TAG_WITNESS_PRESENT`：設計事項が存在し、その句に少なくとも一つのタグ根拠引用がある。

SOURCE相対locator、実バイトSHA-256、行番号、対象の句、対応する設計事項ID、タグを報告し、DS90自身が照合・意味判断を行う。構造的見出し・説明文・候補・禁止・不使用も、重要度による一律除外をしない。機械側が意味重要性を判定しない以上、指摘の採否はDS90が判断する。

**すべての句に引用が存在しても、意味的に適切なタグが付いていること、すべての設計事実が抽出されていることを保証しない。** この監査は常に `REVIEW_REQUIRED` とし、自動PASSや正式採用を行わない。

## 変更しないもの

- `PROJECT_SEARCH` は唯一の検索入口。v0427〜v0429の作業候補検索と正本／登録済み情報の分離を維持する。
- 既存の `DESIGN_TAG_COVERAGE_AUDIT.json` は継続。旧設計PACKと旧 `--events` は後方互換。
- 新しいタグを機械が推測・自動採用しない。ROOT Runtimeへ作品固有情報を埋め込まない。
- 000_C、PKDB CORE、実DB、作品正本、COMMIT権限、ホスト自動実行は変更しない。

## 評価上の境界

機械PASSはSOURCE全文実読・引用照合・省略候補検出の実装を示すのみ。DS90による自律意味判断、検索精度、ユーザー/AI負担削減を実測したものではない。未知情報を「未確定」で残すなどの設計判断そのものはDS90の責務である。
