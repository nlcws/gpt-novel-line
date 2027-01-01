# ILLUSTRATION_MODE_CONTRACT / IM80 v013 / RELEASE r001

## Purpose
既存キャラクター正本を使い、サムネ、扉絵、通常イラスト、季節物、イベント絵、記念絵、コラボ等を作る。

## Canon intents

### RENDER_EXISTING
TEXT CANON + necessary IMAGE CANONを使用。
OPEN fieldを勝手に埋めない。

### EVENT_SPOT
CORE identity / body / character traitsを維持しつつ、event costume / props / decoration / background等をTASK_LOCALで設計できる。
EVENT_LOCAL要素は恒常正本へ伝播しない。

EVENT_LOCALを恒常正本へ昇格する場合はCANONIZATIONを通す。

## Required path
1. source/master text read
2. character detail/status resolution
3. required visual reference resolution/materialization
4. visible part lock for fixed visual fields
5. task/current-state build
6. composition
7. actual tool input plan and prompt freeze
8. PRE_GENERATION_REVIEW
9. approval
10. tool-call preflight
11. one image call
12. post check

## Pose
POSE / ACTION / CAMERA / COMPOSITIONはTASK側で自由。
Behavior Anchorがある場合は本人らしい反応・動きの温度だけ参照し、特定ポーズを複製しない。

## Prompt scope
`PROMPT_COMPILER_CONTRACT.md` に従い、今回の1 callに必要なTEXT constraintsとbound visual anchorsだけを渡す。

## Hard geometry
厳密な座標や版面指定が目的の場合はHard Constraintを使う。
普通の構図はsoft compositionでよい。
