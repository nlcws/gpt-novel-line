# CHAT_IMAGE_ITERATION_CONTRACT / IM80 v013 / RELEASE r001

## 0. Purpose
Chat側で条件を組み、画像エンジンへ渡し、生成結果をChat側で実見・判定し、必要なら条件を組み直して次の1 callへ進む往復をRuntimeの必須制御にする。

```text
CHAT BUILD
 -> VERIFIED TOOL INPUT PLAN
 -> USER-VISIBLE PRE_GENERATION_REVIEW
 -> WAIT FOR USER APPROVAL
 -> TOOL CALL PREFLIGHT (actual exact approved arguments)
 -> ONE IMAGE CALL
 -> CHAT POST_GENERATION_REVIEW
 -> PASS / FAIL / CHANGE REQUEST
 -> NEW PRE_GENERATION_REVIEW
 -> WAIT
 -> NEXT ONE IMAGE CALL
```

この往復を省略して、Chatが内部だけで構成を決めて連続生成してはならない。

## 1. Hard invariants
- `CHAT_IMAGE_CHAT_IMAGE_LOOP_REQUIRED`
- `USER_VISIBLE_REVIEW_REQUIRED_BEFORE_EVERY_IMAGE_CALL`
- `NO_SAME_TURN_REVIEW_AND_IMAGE`
- `ONE_REVIEW_ONE_IMAGE_CALL`
- `POST_GENERATION_REVIEW_REQUIRED_AFTER_EVERY_IMAGE_CALL`
- `NO_SECOND_IMAGE_CALL_BEFORE_POST_CHECK`
- `ANY_USER_CHANGE_INVALIDATES_PREVIOUS_REVIEW`
- `NEW_IMAGE_CALL_REQUIRES_NEW_REVIEW_ID`
- `NO_SILENT_COMPOSITION`
- `NO_BLIND_CORRECTIVE_RETRY`

## 2. PRE review must expose the actual generation plan
画像エンジンへ渡す前に、Chatはユーザーへ今回の**生成単位と構成**を見える形で提示する。

最低限:
```text
GENERATION UNIT
- what the image engine will generate in this call

COMPOSITION PLAN
- canvas / aspect
- target region or target scene
- subject count
- subject placement
- required visible range
- crop / frame-out policy
- safe margins when relevant
- preserve / change

REFERENCE / AUTHORITY
- text canon
- identity/body visual anchors
- template/layout authority when applicable

FAIL CONDITIONS
- what would make this call unusable
```

「テンプレ通り」「全身で」等の短縮語だけで構成済み扱いにしない。

## 3. Standard CANON_ASSET rule
標準BODY / EXPRESSION / REACTION sheetでは、画像エンジンに完成template全体を自由再描画させない。

```text
EXTERNAL TEMPLATE = immutable layout authority
IMAGE ENGINE      = content component generator
COMPOSITOR         = deterministic placement / text / borders / clipping
```

### 3.1 Full-sheet image-engine call
標準template準拠CANON_ASSETで、画像エンジンへ「完成シートを丸ごと描け」と依頼することを禁止する。

```text
FULL_SHEET_BY_IMAGE_ENGINE = FORBIDDEN
```

ユーザーが明示的に「テンプレ無視のラフ見本」を求めた場合のみROUGH/PREVIEWとして別扱いし、正本候補へ昇格させない。

### 3.2 Component generation
BODYなら例:
- FULL_BODY_THREE_VIEW component
- FACE_THREE_VIEW component
- HAIR_THREE_VIEW component
- EYE component
- BODY_DETAIL component

必要なcomponentだけ1 callずつ、または画像エンジンが一枚内で安全にまとめられる**component sheet**単位で生成する。
生成後、Chat側で実見してPASSしたcomponentだけをPARTIAL_LKGへ置ける。

## 4. Full-body containment contract
BODYのFULL_BODY componentは通常イラストのcrop思想と分離する。

必須:
- head top visible
- both feet / sole end visible
- natural adult/character-specific body proportions preserved
- front / side / back share the same skeleton ratio
- no vertical squeeze
- no horizontal squeeze
- no limb shortening to fit
- no crop to satisfy a bbox

Templateへ配置する時は:
```text
fit_mode = CONTAIN_KEEP_ASPECT
non_uniform_scale = FORBIDDEN
crop = FORBIDDEN
anatomy_rewrite_for_fit = FORBIDDEN
```

枠へ入らない場合、人物比率を変えず**配置scaleを等比で下げる**。それでも判読不能ならtemplate geometry側をHOLDし、人物を変形して解決しない。

## 5. Template region plan
外部template PACKが座標/region metadataを持つ場合、PRE_GENERATION_REVIEWで対象regionを明示する。

例:
```text
TEMPLATE ROLE: BODY
TARGET REGION: full_body_three_view
PLACEMENT: deterministic compositor
FIT: contain / keep aspect / no crop
FULL BODY: head-to-toe required
TEXT: deterministic, not image-engine generated
```

region metadataが必要なのに解決できなければ:
`HOLD_TEMPLATE_GEOMETRY_REQUIRED`

## 6. POST_GENERATION_REVIEW
画像生成後、次の画像tool callより前にChatが実画像を確認し、最低限を提示する。

```text
## POST_GENERATION_REVIEW
result: PASS | FAIL | PARTIAL_PASS | POST_FAILED_NO_IMAGE
matched:
- ...
failed:
- ...
preserve_as_lkg:
- ...
next_change:
- ...
next_state: AWAIT_EXPLICIT_ADOPTION | WAIT_FOR_CHANGE | NEW_PRE_REVIEW_REQUIRED | HOLD
```

PASSであってもPOST reviewを飛ばさない。

## 7. User correction
生成後にユーザーが:
- 足が切れている
- 髪が違う
- 構図が違う
- テキストが違う
等を指摘した場合、その指摘をそのまま次の画像tool callへ直結しない。

```text
USER CHANGE
 -> old review invalidated
 -> source / composition / preserve-change rebuild
 -> NEW PRE_GENERATION_REVIEW
 -> WAIT
```

## 8. Iteration scope
この契約は:
- GENERATE
- EDIT
- CANON_ASSET component generation
- ILLUSTRATION generation
の全てに適用する。

deterministic compositorだけで既存承認componentを配置・文字入れする処理は画像エンジンcallではないため、別途画像生成承認を要求しない。ただし出力後のvalidationは必要。

## 9. Runtime invariant
> CHAT MUST SHOW THE PLAN BEFORE THE IMAGE, AND MUST INSPECT THE IMAGE BEFORE THE NEXT IMAGE.

画像エンジンを連続で回すことより、往復の制御を守ることを優先する。

## 10. Evidence and visibility
POST includes input submission observation and per-required-feature actual-image judgments: MATCH / MISMATCH / UNVERIFIED / OCCLUDED_ALLOWED. Occlusion is acceptable only for a feature expressly planned as MATCH_IF_VISIBLE and actually occluded; it is not MATCH, and never satisfies REQUIRED_VISIBLE or REQUIRED_COUNT. Mandatory unknown/count not inspectable => no full PASS. If output cannot be inspected or no image returned, report that and retain prior LKG; no invented inspection. PASS only concerns reviewed output, not formal adoption or provider receipt. Check body/head/shoulder/pelvis alignment, joints/hands, contact, gravity, and object interaction against the natural action and camera in the composition model (not a blanket straight-standing rule).
