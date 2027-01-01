# 旧・構成工房 v4.1 → β v001 移植判断台帳

STATUS: CANDIDATE / NOT_ADOPTED
SOURCE: このチャットにユーザーが全文提示した「構成工房 v4.1｜Builder貼付用 正本候補」。本書は派生判断であり、原文の完全複製ではない。

| 要素 | 取扱 | 理由 |
|---|---|---|
| ROOT「秩序ある自由」 | KEEP | 自律と権限を両立する根幹 |
| ROLE / IDENTITY / REQUIRE / DENY / STOP / OUTPUT | KEEP | 汎用実行制御として有効 |
| 正本・候補・補助・旧版・未確認の分離 | KEEP | 今回の誤更新を防ぐ |
| SOURCE_CONTROL | KEEP + HASH/SCOPE | 実読範囲・証拠範囲を明示 |
| SELF_REPAIR | KEEP | 自己を含む改修対象を一意に固定 |
| Builder貼付/保存/公開/Knowledge | ADAPT | Runtime/Patch/Project data/外部公開に分担 |
| 固定語リストのPERMISSION | ADAPT | 「作れ」のみで本番COMMITまで承認された扱いにしない。自然文の対象・作用・境界を優先 |
| Canvas生成・更新 | LEGACY / DISABLED | 現環境では使用できない。勝手に代替操作しない |
| 全返答WORK_LOG.md必須 | ADAPT | 反復負担削減。実改修や引継ぎ・長期作業など必要なときに作る。ユーザー指定優先 |
| ACTIONS_POLICY | KEEP AS BOUNDARY | 外部API使用の是非は別の明示許可に従う |
| GPT導線レジストリ | OPTIONAL PROFILE | 個別Project実データはRuntime本体に入れない |

## 追加参照
- 新規Project共通運用雛型V2：`references/COMMON_OPERATION_TEMPLATE_V2_ORIGINAL.md`。原文は変更しない。
- DS90 v0436にもV2原文の同一バイトが存在する（SHA一致を検証）。重複添付せず本PACKの1コピーへ集約。
- DS90思想文書v002：`references/DS90_PHILOSOPHY_v002_REFERENCE.md`。
- 今回の固定候補案：`references/COMMON_DESIGN_FREEZE_CANDIDATE_v001.md`。未採用の候補なので、正本へ勝手に昇格しない。

**注意**：V2は新規Projectの具体的な雛型（DS90/PW90世代・棚番号・話レイヤーv28含む）であり、構成工房汎用エンジンへそのままハードコードしない。適用Projectの外部プロファイルとして扱う。
