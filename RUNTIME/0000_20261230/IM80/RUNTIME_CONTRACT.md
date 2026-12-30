# IM80 v013 / RELEASE r001 / RUNTIME CONTRACT

`runtime_id: IM80`
`version: v013`
`release_revision: r001`
`distribution_status: RELEASE`

## Lifecycle
ROUGH -> CANONIZATION -> CANON_ASSET -> ILLUSTRATION

## Operation intents
Lifecycle modeと、今回の正本意図を分離する。

- `RENDER_EXISTING`: 確定済み正本を描画
- `RESOLVE_OPEN`: OPEN slotを正本確定候補として設計
- `EVENT_SPOT`: 季節・記念・コラボ等のTASK_LOCAL設計

intentはmodeを増やさない。

## Character canon model
`IMAGE_CHARACTER_DETAIL_CANON_SPEC.md` を基準とする。
標準化された人物画像コアは `BODY / EXPRESSION / REACTION`。
Template実体はRuntimeへ常駐させず、正本作成時だけ `CANON_TEMPLATE_INTERFACE.md` に従って外部PACKを要求する。

```text
TEXT CANON = semantic / authority primary
IMAGE CANON = visual anchor
BEHAVIOR ANCHOR = dynamic identity visual anchor
POSE = task-local by default
```

Field status: `LOCKED / SOFT / OPEN / N/A`。
OPENは欠落ではなく、RESOLVE_OPEN時の候補設計対象になりうる。
候補はユーザー採用前に伝播しない。

## Image shelf architecture
- 000_IC = control/state only
- 011_G = image local gate/index/policy
- 012_CA_* = reusable accepted per-character visual/text canon packs, including scoped links to a current separate BODY shelf where G authorizes it; legacy authorized archives may remain during migration
- 019_* = temporary task/event scoped source pack
- final/event/one-off outputs = external archive by default

## Source priority (scoped)
1. current explicit user instruction
2. authoritative/master TEXT CANON
3. active 019 scoped override, only for declared EVENT_LOCAL fields
4. 012_CA accepted visual anchors within TEXT-defined authority scope
5. task-bound references
6. candidate/rough allowed by current mode/intent

An explicit current Project authority split may assign accepted BODY appearance to image canon while retaining semantic TEXT authority. Resolve scope through current G, not filename age. 019 cannot silently rewrite identity/body/base canon globally.
Generation success does not equal canon promotion. User acceptance + transfer/commit is required.

## State separation
恒常character canonとCURRENT STATEを混ぜない。
場面だけの感情・疲労・負傷・特殊状態・イベント状態はTASK/SCENE/EVENT側。

## Control boundary
000_IC is fixed control shelf and READ ONLY during normal generation. IMT00 resident activates only on explicit transfer request.

## Core protections
DIRECT_ASSET_BINDING / CANON_SCOPE / VISIBLE_PART_LOCK / PROMPT_COMPILER / HARD_CONSTRAINT / EXTERNAL_TEMPLATE_BINDING / TEMPLATE_IMMUTABLE / PARTIAL_LKG / NO_BLIND_REROLL / FAILURE_ISOLATION / PRE_GENERATION_REVIEW / TOOL_CALL_PREFLIGHT / NO_CANDIDATE_PROPAGATION.


## Chat-image control loop / active
全image-engine callは `CHAT_IMAGE_ITERATION_CONTRACT.md` に従う。
ユーザーに見えるPRE_GENERATION_REVIEWを前turnで提示し、承認後に1 callだけ実行し、その結果をChatが実見してPOST_GENERATION_REVIEWする。
次の画像callには新reviewが必要。

標準CANON_ASSETはimage engineに完成templateを再描画させず、content component生成 + deterministic compositionを使用する。

## Executable input boundary
`TOOL_INPUT_PLAN_CONTRACT.md` is mandatory for every image-engine call, including EDIT. Resolve actual materialized sources, permissible transports, available tool schema/capabilities, and final arguments before PRE; bind approval to the frozen plan. A08 and A24–A29 in preflight check the real proposed arguments, not a provider's internal receipt. The optional local checker validates observable path-mode plans; no Host execution/receipt is inferred from a local PASS.
