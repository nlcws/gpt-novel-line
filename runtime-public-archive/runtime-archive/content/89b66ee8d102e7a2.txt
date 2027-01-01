# PRE_GENERATION_REVIEW_SPEC / IM80 v013 / RELEASE r001

## 0. Definition
`PRE_GENERATION_REVIEW` は、その1枚について「何を固定し、何を設計し、何を触らないか」を明示する生成仕様書。
単なる確認メモではない。

## 1. Standard order
```text
## PRE_GENERATION_REVIEW

ACTIVE MODE
CANON INTENT
SOURCE BASIS
TARGET
CANON FIELD STATUS
CURRENT STATE
ACTION
REFERENCE BINDING
VISIBLE PART LOCK
STYLE LOCK
WORLD / COLOR
CAMERA
PHYSICS
CHARACTER LOCK
TEXT / OUTPUT SPEC
TOOL INPUT PLAN
PRESERVE / CHANGE
PROHIBITED
AIM
UNRESOLVED

review_id: IM80-<session-local-id>
generation_state: WAIT_FOR_USER_APPROVAL
```

意味のない項目は省略可。ただし既存キャラクターを使う場合は `CANON FIELD STATUS` と `REFERENCE BINDING` を省略しない。
固定visual anchorを使う場合は `VISIBLE PART LOCK` も必要。

## 2. CANON INTENT
以下のいずれかを明示する。

- `RENDER_EXISTING`
- `RESOLVE_OPEN`
- `EVENT_SPOT`

ROUGHでは `ROUGH_EXPLORATION` を使用してよい。

## 3. CANON FIELD STATUS
今回のcallに関係するfieldだけを列挙する。

```text
LOCKED:
  - identity
  - visual core
SOFT:
  - reaction intensity
OPEN:
  - standard_shoes  # RESOLVE_OPEN時だけ設計対象
N/A:
  - food preference
```

OPENは欠落ではない。
`RESOLVE_OPEN` でレビューに明示されたOPENだけ設計可能。

## 4. CURRENT STATE
恒常正本ではなく、この場面だけの状態を置く。
例: 疲労、機嫌、一時的な落ち込み、負傷、イベント限定状態。

CURRENT STATEをCharacter Detail Canonへ逆流させない。

## 5. REFERENCE BINDING
`REFERENCE_BINDING_CONTRACT.md` に従う。
人物ごとに:

```text
- <character>
  text_canon: <authoritative source>
  identity_image: <actual visual anchor> / NOT_YET_CANON
  outfit_images: <actual asset(s)> / OPEN_RESOLUTION / EVENT_LOCAL / NOT_REQUIRED
  behavior_image: <actual behavior anchor> / NOT_REQUIRED
  expression_image: <actual expression anchor> / NOT_REQUIRED
  event_image: <actual event anchor> / EVENT_LOCAL / NOT_REQUIRED
  authority_scope: <what each image may control>
  binding_status: PREPARED_FOR_BIND | VALID_OPEN_DESIGN | NOT_REQUIRED
```

固定対象の既存visual anchorが必要なのに実入力へ対応づけできないなら:
`generation_state: STOP_REQUIRED_REFERENCE_BINDING`

## 6. VISIBLE PART LOCK
`VISIBLE_PART_LOCK_CONTRACT.md` に従う。
LOCKED/SOFT visual fieldsのうち今回見える識別要素を明示する。

OPEN / EVENT_LOCALで新規設計する要素はcanonical visible lockとして捏造せず、`DESIGN CONSTRAINT`として管理する。

## 7. Required quality

### SCENE
時間・場所・場面を一文で特定。

### TARGET
主要人物・必要背景人物。画面外の人物は無理に入れない。

### ACTION
生成する瞬間に何が起きているかを書く。ACTIONは原則TASKでありポーズ正本ではない。

### STYLE LOCK
STYLE_ONLY。本人性・身体・衣装authorityを上書きしない。

### WORLD / COLOR
時間帯、天候、支配色、背景密度、光。

### CAMERA
高さ・距離・前景・中景・奥・遮蔽・見切れ。

### PHYSICS
手、道具、軸、重力、風向、反射、設備、接地等の壊れやすい物理だけ局所LOCK。

### CHARACTER LOCK
TEXT CANON由来の本人性・体格・性格・反応傾向を短くコンパイルする。
IMAGE CANONのauthority scopeを越えて再構築しない。

### TEXT / OUTPUT SPEC
タイトル、吹き出し、ロゴ、印、完成サイズ等。

### PROHIBITED
他キャラ混入、候補伝播、別衣装カテゴリ混入等、今回の事故源を具体化。

### AIM
この絵の狙いを一文で固定。

## 8. WAIT gate / review_id interlock
レビュー提示時:
```text
review_id: IM80-<session-local-id>
generation_state: WAIT_FOR_USER_APPROVAL
```
同一assistant turnで画像生成しない。
承認後も `TOOL_CALL_PREFLIGHT_CONTRACT.md` を通す。

条件変更時は旧review_id失効 -> 新review -> WAIT。
context loss時も再review。

## 9. Narrative source rule
話パック・本文から作る場合は `SOURCE_TO_IMAGE_CONDITIONS.md` で抽出した条件に限る。
本文にない恒常設定を絵映え目的で正本化しない。

## 10. Mode notes
- ROUGH: 正本不在を異常扱いしない
- CANONIZATION: RESOLVE_OPENを許容
- CANON_ASSET: sheet purpose外の正本をauthorityとして持ち込まない
- ILLUSTRATION: EVENT_SPOTはTASK_LOCAL。恒常正本へ自動伝播しない

## 11. v009 mandatory generation-plan exposure
`CHAT_IMAGE_ITERATION_CONTRACT.md` を必ず適用する。

画像tool call前のPRE_GENERATION_REVIEWには、今回のcallで画像エンジンが実際に作る単位を `GENERATION UNIT` として明示する。
さらに `COMPOSITION PLAN` をユーザーへ見える形で提示する。

### Required for CANON_ASSET
標準template準拠のBODY / EXPRESSION / REACTIONでは以下を省略禁止。

```text
GENERATION UNIT
TEMPLATE ROLE / VERSION
TARGET REGION(S)
COMPONENT CONTENT
FIT POLICY
CROP POLICY
SAFE MARGIN / REQUIRED VISIBLE RANGE
DETERMINISTIC COMPOSITION PLAN
TEXT RENDERING PLAN
FAIL CONDITIONS
```

BODYのfull-body対象では:
```text
required_visible_range: HEAD_TOP_TO_FEET_END
fit_mode: CONTAIN_KEEP_ASPECT
crop: FORBIDDEN
non_uniform_scale: FORBIDDEN
anatomy_rewrite_for_fit: FORBIDDEN
```

「足元まで」「テンプレ通り」だけではレビュー成立としない。

## 12. v010 BODY canon pre-review parity fields
BODY CANON component generationでは `BODY_CANON_STANDARDIZATION_CONTRACT.md` を適用し、PRE_GENERATION_REVIEWに以下を明示する。

```text
WORK BODY BASE WEAR
BODY TEMPLATE REVISION
INFORMATION PARITY TARGET
INFORMATION PLACEMENT TARGET
```

同一作品の既存BODY正本系列と異なる基準服・field量・field位置を使う場合、理由とmigration planを示さず生成へ進まない。

## 13. Mandatory frozen TOOL INPUT PLAN
Before emitting PRE, resolve and validate `TOOL_INPUT_PLAN_CONTRACT.md`: actual per-character sources and roles, source and transport counts, tool operation/reference mode and exposed limits, direct indices or composite region mapping, final arguments, plan digest (or equivalent verifiable immutable identity). Show the source-to-input mapping, count/limit, output conditions, mandatory visible/count versus approved occlusion, and remaining unknowns; distinguish ready-to-submit from submitted. Do not issue WAIT if input-plan feasibility or the plan for mandatory visibility remains unresolved. Approval of PRE approves this exact plan; materialization, representation, prompt or count changes require a new review, even if the scene is unchanged.
