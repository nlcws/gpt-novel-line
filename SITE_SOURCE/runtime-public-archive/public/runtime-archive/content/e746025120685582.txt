# PROMPT_COMPILER_CONTRACT / IM80 v013 / RELEASE r001

## Purpose
Runtime全文を画像エンジンへ投げず、今回の1 callに必要な意味制約だけへ圧縮する。

## Principle
TEXT CANONが「何を固定・設計・禁止するか」を決め、IMAGE CANONはvisual anchorとしてbindする。
画像だけを渡してauthority解釈を画像エンジン任せにしない。

## Input
- active mode / canon intent
- current target
- LOCKED / SOFT / OPEN / N/A
- current state
- resolved/materialized visual anchors + authority scope + their exact planned input mapping
- behavior anchor when needed
- visible part locks
- open/event design constraints
- action/pose
- visual style
- camera/crop
- prohibited changes

## Output sections
```text
TARGET / IDENTITY
CANON INTENT
LOCKED VISUAL + CHARACTER TRAITS
OPEN / EVENT LOCAL DESIGN TARGETS
CURRENT STATE
TASK / ACTION
REQUIRED VISIBLE FEATURES
BEHAVIOR TEMPERATURE
STYLE / RENDERING
CAMERA / CROP
DO NOT CHANGE / DO NOT INHERIT
OUTPUT INTENT
```
不要sectionは省略する。

## Reference handling
IMAGE CANONがある場合、visual anchorは実画像bindする。
promptは画像の何を固定するか、何を無視するかをTEXT authorityから短く明示する。

Reaction / Behavior Anchorは動きの本人性だけを補助し、特定ポーズ・衣装・背景を継承しない。

## OPEN / EVENT
OPENはRESOLVE_OPENで明示されたfieldだけ設計する。
EVENT_SPOTはEVENT_LOCALだけ設計する。
候補を恒常設定としてpromptへ再投入しない。

## Hard constraints
exact pixel coordinates / ruler / panel boundary / text baseline / bbox clipping等は自然言語だけで保証しない。
`HARD_CONSTRAINT_CONTRACT.md` へ渡す。

## Anti-bloat
同義反復を増やさない。
Runtime履歴・棚構造・関係ない人物DBを画像エンジンへ説明しない。

## Final argument freeze
Compile concrete image input arguments after source roles/locks and transport ordering are resolved. Explicitly identify index/region-to-character roles and authority boundaries (including composite wardrobe-only transport). Freeze the exact prompt and other tool arguments in the input plan before PRE. Do not recompile silently after approval. `TOOL_INPUT_PLAN_CONTRACT.md` defines the check.
