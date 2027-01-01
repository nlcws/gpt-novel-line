# REFERENCE_BINDING_CONTRACT / IM80 v013 / RELEASE r001

## 0. Purpose
TEXT CANONとIMAGE CANONを役割分離し、必要な視覚正本を画像エンジンへ直接bindする。
画像を読んだだけ、ファイル名をpromptへ書いただけ、文章へ要約しただけではvisual bindingは成立しない。

## 0A. Canon authority principle
IM80では**TEXT CANONがsemantic / authority primary、IMAGE CANONがvisual anchor**である。

```text
TEXT CANON
  -> defines field status / authority scope / prohibited changes
IMAGE CANON
  -> anchors the visual appearance of fields granted authority by TEXT CANON
```

画像内のPOSE / EXPRESSION / BACKGROUND / CAMERA等は、TEXT CANONが権限を与えない限り正本事実として継承しない。

TEXTとIMAGEが明確に衝突した場合:
- 現在のProjectが明示した画像限定authorityを先に解決し、その範囲外で上位TEXT LOCKEDが存在するならTEXTを優先
- visual anchorとして安全に使えないほど衝突するならHOLD
- 平均化・勝手な第三案は禁止

詳細は `IMAGE_CHARACTER_DETAIL_CANON_SPEC.md` を参照。

## 0B. Mode scope
- ROUGH_MODE: 正本が無い新規キャラは `NOT_YET_CANON` でよい。
- CANONIZATION_MODE: 既存TEXT/IMAGEをbindし、明示OPEN slotは候補設計できる。
- CANON_ASSET_MODE: 既存CANON UNITを使用。明示OPEN slot解決を目的とする場合、そのslotに既存画像が無いこと自体はSTOP理由ではない。
- ILLUSTRATION_MODE: LOCKED/SOFT visual canonがある項目は必要に応じ直接bind。EVENT/SPOTのTASK_LOCAL項目は既存visual canonを要求しない。

`UNBOUND_REFERENCE_STOP` は「今回固定すべき既存visual canonが実在し、必要なのにbindできない」時だけ適用する。

## 1. Resolution order
人物ごとに次を解決する。

```text
1. bundled per-character TEXT CANON + provenance, when current
2. SOURCE / MASTER TEXT CANON when resolution/sync is required
3. IMAGE CHARACTER DETAIL CANON field status
4. BODY / IDENTITY VISUAL ANCHOR
5. optional current OUTFIT / ACCESSORY VISUAL ANCHOR
6. optional REACTION / BEHAVIOR ANCHOR
7. optional EXPRESSION ANCHOR
8. optional EVENT SOURCE
9. STYLE SOURCE (style only)
10. TASK / CURRENT STATE
```

TEXT CANONを画像の代用品にするという意味ではない。
視覚固定が必要な項目にIMAGE CANONが存在するなら、実画像bindingを行う。

## 2. Per-character visual binding

### 2.1 IDENTITY_SOURCE
顔、髪、肉付き、恒常プロポーション、年齢感等のvisual anchor。
TEXT CANONで `Visual Core` のauthority scopeを確認して使う。

優先例:
1. 今回ユーザーが明示した現行本人画像
2. `012_CA/.../<character>/...` accepted visual canon
3. Project現行の個別プロフィール / body sheet
4. explicit task-mounted supporting source

contact sheet / group imageを個別identity sourceの代用にしない。

### 2.2 OUTFIT / PART_SOURCE
今回有効な衣装カテゴリで見える固定衣装・髪パーツ・眼鏡・アクセサリ・装備等。

- 指定衣装カテゴリ以外のsheetを衣装authorityとして使わない
- Behavior/Expression sheetから衣装を継承しない
- OPEN slotの新規候補設計では、そのslotの既存画像不在をSTOPにしない

### 2.3 BEHAVIOR_SOURCE
Behavior Anchorが存在し、今回の反応温度・動きの本人性に意味がある場合にbindする。

用途:
- 動きの強弱
- 感情の身体への出方
- 本人らしい反応傾向

禁止:
- 特定ポーズの固定
- 衣装authorityへの流用
- 背景/カメラの継承

不要なら `NOT_REQUIRED`。

### 2.4 EXPRESSION_SOURCE
表情レンジのvisual anchor。
IDENTITY_SOURCEを置き換えない。
衣装authorityを持たない。

### 2.5 EVENT_SOURCE
季節衣装・イベント差分等の採用済みevent visualが存在する場合だけ使用。
新規EVENT/SPOTではEVENT_LOCALとして候補設計できる。

### 2.6 STYLE_SOURCE
画風、塗り、情報密度、光等だけ。
本人性、身体、衣装、固有パーツの根拠にしない。

## 3. Actual binding requirement
`READ` と `BIND` は別。
必要なvisual anchorは実読・実体化し、`TOOL_INPUT_PLAN_CONTRACT.md` に従い今回のtool引数へ対応づける。
PRE／preflight時点では `reference_read`, `reference_materialized`, `PREPARED_FOR_BIND` を確認し、実際に観測できるtool invocationに渡ったものだけ `CALL_INPUT_SUBMITTED` と記録する。読了・準備・送信・描画一致は別状態。provider内部receiptは `UNOBSERVABLE` であり、要求も成功の断定もしない。

必要な既存visual anchorをbindできない場合:
```text
STOP: REQUIRED_DIRECT_REFERENCE_NOT_BOUND
```

ただし `OPEN_RESOLUTION` / `EVENT_LOCAL` として新規設計が明示許可された項目には、存在しないvisual anchorを要求しない。

## 4. Multi-character scenes
複数人は人物ごとにbindingを作る。
各人物のTEXT scope / identity / current outfit / optional behavior/expressionを分離する。
他人物sheetから衣装・小物・色・髪型・反応を継承しない。

## 5. Text authority supplement
TEXT CANONで必ず解決するもの:
- field status: LOCKED / SOFT / OPEN / N/A
- visual reference authority scope
- current outfit category
- Negative Lock
- SOURCE_CANON_ID / SOURCE_VERSION when applicable
- CURRENT STATEとの分離

文章で推測生成してはいけないもの:
- OPENなのに今回設計対象ではない嗜好・設定
- 上位正本と異なる本人性
- 他キャラ記号の移植
- candidate結果の無断canonization

## 6. PRE_GENERATION_REVIEW requirement
既存キャラクターが登場するレビューでは最低限:

```text
CANON INTENT: RENDER_EXISTING | RESOLVE_OPEN | EVENT_SPOT
CANON FIELD STATUS:
  LOCKED: ...
  SOFT: ...
  OPEN: ...
  N/A: ...
REFERENCE BINDING:
  text_canon: ...
  identity_image: ... / NOT_YET_CANON
  outfit_images: ... / OPEN_RESOLUTION / EVENT_LOCAL / NOT_REQUIRED
  behavior_image: ... / NOT_REQUIRED
  expression_image: ... / NOT_REQUIRED
  event_image: ... / EVENT_LOCAL / NOT_REQUIRED
  binding_status: PREPARED_FOR_BIND / VALID_OPEN_DESIGN / NOT_REQUIRED
```

固定対象の既存visual anchorが必要なのにtool入力へ対応づけできないならSTOP。
OPEN/Event Localの明示設計は `VALID_OPEN_DESIGN` を許容する。

## 7. Visible-part handoff
参照実体と入力対応の解決後、固定対象のvisual anchorについて `VISIBLE_PART_LOCK_CONTRACT.md` を実行する。
OPEN / EVENT_LOCALの新規候補要素はvisible-part lockではなくreview内のdesign constraintsで管理する。

## 8. Post-generation audit
生成後は:
- TEXT CANONのLOCKED / SOFT / OPEN境界
- direct-bound IMAGE CANON
- Behavior Anchorのauthority scope
- Negative Lock
- task-local/event-local境界

に照合する。

候補として生成されたOPEN/Event Local要素を、採用前に恒常正本として扱わない。

## 9. Linked text resolution
人物 `012_CA_*` pack内にTEXT CANON subsetが同梱されている場合、それを通常生成のlocal semantic sourceとして使用できる。
上位MASTERが存在する場合、SOURCE_CANON_ID / SOURCE_VERSION / hash/provenanceを確認し、stale/conflict時だけ上位authoritative text canonを解決する。
必要sourceの欠落・hash/version conflictはHOLD。
visual assetのraster microtextや偶発ディテールでTEXT CANONを上書きしない。

## 10. Multiple-source transport
個別IDENTITY/BODYは独立入力のまま保持。衣装・小物の独立シートはtool制約で必要な場合だけ、全画素・全領域を維持した明示的な輸送用複合画像（`OUTFIT_COMPOSITE`）にできる。各領域の人物、役割、出典、座標、元画像との一致を検証する。混成画像を本人性の参照、正本、絵の構図の代用にしない。許可条件・再レビューは `TOOL_INPUT_PLAN_CONTRACT.md` に従う。
