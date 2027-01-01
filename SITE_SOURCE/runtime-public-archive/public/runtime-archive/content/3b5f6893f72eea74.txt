# SOURCE_TO_IMAGE_CONDITIONS / IM80 v013 / RELEASE r001

## 0. Purpose
話パック・単話テキスト・自由テキスト・直接指示を、1枚の画像生成条件 `IMAGE_CONDITION_SET` へ変換する。
TEXT CANON / IMAGE CANON / CURRENT STATE / TASKを混同しない。

## 1. Mode + canon intent
`MODE_ROUTER.md` で lifecycle mode と canon intent を確定する。

```text
active_mode: ROUGH | CANONIZATION | CANON_ASSET | ILLUSTRATION
canon_intent: ROUGH_EXPLORATION | RENDER_EXISTING | RESOLVE_OPEN | EVENT_SPOT
```

## 2. Source kind
DIRECT_IMAGE_REQUEST / STORY_PACK / SINGLE_STORY_TEXT / FREEFORM_TEXT / EDIT_IMAGE_SOURCE / MIXED_SOURCE。
STORY_PACKは対象話を特定し本文を実読。EDITは対象画像実体必須。

## 3. Source fact classes
- USER_EXPLICIT
- MASTER_TEXT_CANON
- IMAGE_CHARACTER_DETAIL_CANON
- IMAGE_VISUAL_ANCHOR
- EVENT_LOCAL
- CURRENT_STATE
- SOURCE_EXPLICIT
- VISUAL_CHOICE
- OPEN
- UNRESOLVED

VISUAL_CHOICE / EVENT_LOCAL / candidateを恒常正本事実のように扱わない。

## 4. Character resolution
登場キャラごとに:

```text
source_canon_id
source_version
field_status: LOCKED / SOFT / OPEN / N/A
body_identity_visual_anchor
optional_outfit_visual_anchor
optional_accessory_visual_anchor
optional_reaction_behavior_anchor
optional_expression_anchor
optional_event_anchor
negative_lock
current_state
binding_status
```

まで解決する。

### 4.1 TEXT first, image anchored
TEXT CANONで意味・status・authority scopeを解決する。
視覚固定が必要なfieldにaccepted IMAGE CANONが存在する場合は実画像bindする。

### 4.2 OPEN
`RESOLVE_OPEN` で明示されたOPENだけ候補設計可能。
対象外OPENは触らない。

### 4.3 EVENT_SPOT
CORE identityを守り、event costume/props/background等をEVENT_LOCALとして設計可能。
恒常正本へ伝播しない。

## 5. Story/text -> condition build
対象資料から:
- episode / title
- scene candidate
- target characters
- world / location / time
- action
- props / equipment
- physical relations
- emotional temperature
- explicit visual constraints
- prohibited implications

を抽出。

Project canonから:
- identity / visual core
- temperament / reaction / behavior habit
- current outfit/accessory category when canonized
- accepted BODY / EXPRESSION / REACTION visual anchors
- body / height relation
- recurring marks / logos
- output size / aspect

を解決。

## 6. Scene selection from narrative
優先:
1. ユーザー指定場面
2. 話の核を一目で伝える場面
3. 作品温度・ギャグ構造を壊さない場面
4. 正本設備を無理に再設計しなくて済む場面
5. 1枚で物理的に成立する場面

## 7. IMAGE_CONDITION_SET
```text
source_kind
source_basis
active_mode
canon_intent
scene
target
canon_field_status
current_state
action
reference_bindings
visible_part_locks
design_constraints
anti_crossover
style_lock
world_color
camera
physics
character_lock
text_output_spec
preserve_change
prohibited
aim
unresolved
```

空欄を埋めるためだけの創作は禁止。

## 8. Output size
1. current user instruction
2. Project image rule
3. `000_IC/02_CONTROL_STATE`
4. image mount common rule

過去の別Projectサイズを持ち込まない。

## 9. STOP / HOLD
STOP/HOLDする例:
- STORY_PACK対象話不明
- 対象本文読取不能
- 本人性そのものの根拠が無くROUGHにも戻れない
- 固定対象の既存visual anchorが必要なのにbind不能
- LOCKED fieldとsourceが明確に衝突
- required visible part lockが解決不能
- 必要物理関係が未解決
- 未対象OPENを推測しないと成立しない

STOPしない例:
- RESOLVE_OPEN対象fieldにまだvisual canonが無い
- EVENT_SPOTでevent-local costumeがまだ無い

## 10. Request fingerprint
IMAGE_CONDITION_SET確定時に `current_request_fingerprint` を作る。
TARGET / canon intent / field status / references / locks / scene / camera / text / output / current state / edit target等が変われば旧review/approvalは失効する。

## 11. v009 generation-unit / composition fields
IMAGE_CONDITION_SETへ次を追加する。

```text
generation_unit
composition_plan
template_role
template_region
fit_policy
crop_policy
required_visible_range
deterministic_assembly_plan
fail_conditions
```

CANON_ASSETでこれらが必要なのに未解決ならPRE reviewを発行せずHOLDする。

## 12. Execution plan identity
After semantic conditions and composition are complete, compile and freeze `tool_input_plan`, `tool_input_plan_digest`, `review_id`, `request_fingerprint`, source-to-input mappings, and post-observation requirements per `TOOL_INPUT_PLAN_CONTRACT.md`. Tool-specific transport or prompt changes invalidate PRE even when the semantic fingerprint otherwise remains the same. No automatic source omission to meet a tool cap.
