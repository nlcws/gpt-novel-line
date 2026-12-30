# VISIBLE_PART_LOCK_CONTRACT / IM80 v013 / RELEASE r001

## 0. Purpose
TEXT CANONでauthorityを確認し、実読・実体化済みIMAGE CANONから今回の画面で落としてはいけない視覚識別要素をLOCKする。
ROUGHの未正本対象へcanon lockを捏造しない。

```text
TEXT CANON SCOPE
-> DIRECT VISUAL REFERENCE RESOLUTION
-> VISIBLE PART EXTRACTION
-> PER-CHARACTER PART LOCK
-> VERIFIED TOOL INPUT PLAN
-> PRE_GENERATION_REVIEW
```

`REFERENCE_BINDING_CONTRACT.md` が参照sourceとauthorityを決め、本契約は固定対象のvisual fieldから今回何を落としてはいけないかを決める。

## 1. Scope
適用対象:
- LOCKED visual field
- 必要に応じSOFT visual fieldの本人性シグネチャ

適用しない:
- RESOLVE_OPENで新規設計中のfield
- EVENT_LOCALで新規設計中のfield
- N/A
- Behavior Anchor内の偶発衣装/背景/ポーズ

OPEN / EVENT_LOCAL要素はcanonical lockではなく `DESIGN_CONSTRAINT` として管理する。

## 2. Hard invariants
- `VISIBLE_PART_LOCK_REQUIRED_WHEN_FIXED_VISUAL_CANON_APPLIES`
- `PART_LOCK_DERIVED_FROM_CANON_UNIT`
- `TEXT_SCOPE_BEFORE_IMAGE_EXTRACTION`
- `NO_REFERENCE_HOPE_ONLY`
- `NO_CROSS_CHARACTER_PART_TRANSFER`
- `COUNTED_PARTS_KEEP_COUNT`
- `ASYMMETRIC_PARTS_KEEP_SIDE`
- `VISIBLE_COSTUME_SIGNATURE_KEEP`
- `STYLE_CANNOT_OVERRIDE_PART_LOCK`
- `OPEN_IS_NOT_FAKE_LOCK`

## 3. Per-character extraction
TEXT CANONで今回有効なfield / outfit categoryを確認した後、実読・実体化済み `IDENTITY_SOURCE` / `OUTFIT_SOURCE` / `EVENT_SOURCE` から該当visual featureを抽出する。

対象例:
- 髪色 / インナーカラー / メッシュ
- 髪型 / 結び位置
- 眼鏡
- 耳 / 尾 / 羽
- 固有アクセサリ
- 有効衣装カテゴリの衣装シグネチャ
- 固有装備
- 肉付き / 体格差 / 年齢感
- 左右非対称パーツ

別カテゴリsheet、Expression、Behavior Anchorから衣装authorityを拾わない。

## 4. Lock classes
- `REQUIRED_VISIBLE`: 今回見えること自体が必要
- `MATCH_IF_VISIBLE`: 隠れてよいが見えるなら一致必須
- `REQUIRED_COSTUME_SIGNATURE`: 有効衣装カテゴリの主要シグネチャ
- `REQUIRED_COUNT`: 数を固定
- `ASYMMETRIC_LOCK`: 左右差を固定

## 5. Lock record
```text
VISIBLE_PART_LOCK
- character: <name>
  text_scope: <TEXT CANON field / status>
  derived_from:
    - <resolved actual visual anchor>
  locks:
    - part: <feature>
      class: <lock class>
      value: <canonical value>
      evidence: <text + image source>
  crossover_forbidden:
    - <other character feature>
  lock_status: LOCKED
```

TEXTだけで十分明瞭な固定条件は補助evidenceになりうる。ただしvisual anchorが存在し今回必要ならbindを省略しない。

## 6. Composition interaction
VISIBLE_PART_LOCKは全身表示を要求しない。
REQUIRED_VISIBLEだけCAMERA/CROPで可視を確保する。
MATCH_IF_VISIBLEは自然な遮蔽・フレームアウト可。
構図とlockが両立しない場合は生成前に構図を直す。

## 7. Multi-character anti-crossover
人物ごとにLOCKを独立させる。
他キャラの髪・衣装・小物・色文法・Behavior signatureを移植しない。
STYLE参照でも上書き不可。

## 8. PRE_GENERATION_REVIEW gate
固定visual canonが適用されるキャラでは `REFERENCE BINDING` と `VISIBLE PART LOCK` を表示する。

以下はSTOP:
- required fixed lock unresolved
- bound imageとTEXT scopeが衝突し解決不能
- lockと構図が両立不能
- counted/asymmetric partが曖昧

OPEN / EVENT_LOCALの未設計要素だけを理由にSTOPしない。

## 9. Post-generation audit
生成結果をTEXT scope + direct-bound visual anchor + lockで判定する。
`雰囲気が近い` はPASS条件ではない。
候補OPEN/Event Localを採用前にcanonical lockへ変換しない。
