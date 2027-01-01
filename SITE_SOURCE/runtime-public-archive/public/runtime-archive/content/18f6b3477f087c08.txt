# VALIDATION_CHECKLIST / IM80 v013 / RELEASE r001

## Static architecture
- [ ] 4 lifecycle modes preserved: ROUGH / CANONIZATION / CANON_ASSET / ILLUSTRATION
- [ ] canon intents exist without adding modes: RENDER_EXISTING / RESOLVE_OPEN / EVENT_SPOT
- [ ] TEXT CANON is semantic/authority primary
- [ ] IMAGE CANON is scoped visual anchor, not whole-image authority
- [ ] Character Detail fields exist: Identity / Visual Core / Temperament / Reaction Pattern / Behavior Habit / Preference-Dislike / Social Tone / Negative Lock / Visual References / Behavior Anchor
- [ ] field status exists: LOCKED / SOFT / OPEN / N/A
- [ ] OPEN is not treated as missing data
- [ ] only reviewed OPEN fields can be designed under RESOLVE_OPEN
- [ ] OPEN candidate is DO_NOT_PROPAGATE until user adoption
- [ ] Behavior Anchor expresses dynamic identity and does not hard-lock exact pose
- [ ] Behavior Anchor cannot override outfit/accessory/background/camera authority
- [ ] CURRENT STATE is separated from persistent character canon
- [ ] EVENT_SPOT isolates EVENT_LOCAL fields from persistent canon
- [ ] SOURCE_CANON_ID / SOURCE_VERSION supported for derived image canon
- [ ] DIRECT_ASSET_BINDING remains required for fixed visual anchors when they exist and matter
- [ ] VISIBLE_PART_LOCK applies only to fixed visual fields; OPEN/EVENT_LOCAL use DESIGN_CONSTRAINT
- [ ] PROMPT_COMPILER carries text authority + visual anchor role, not image-only interpretation
- [ ] PRE_GENERATION_REVIEW includes CANON INTENT / FIELD STATUS / CURRENT STATE
- [ ] tool preflight checks OPEN/EVENT isolation
- [ ] candidate generation never equals canon promotion
- [ ] 000_IC remains READ ONLY during normal generation
- [ ] mount bands and peer-root architecture unchanged
- [ ] legacy project policy conflict is HOLD, not silent migration

## External template / hard-constraint regression
- [ ] Runtime package contains no character canon template bitmap
- [ ] `CANON_TEMPLATE_INTERFACE.md` exists
- [ ] BODY / EXPRESSION / REACTION are the standardized visual core
- [ ] standardized CANON_ASSET build requires an external generic template PACK
- [ ] missing template => STOP_CANON_TEMPLATE_REQUIRED for that sheet task only
- [ ] normal ILLUSTRATION / EDIT / EVENT_SPOT does not require template PACK
- [ ] template is not identity source or style source
- [ ] template version is decoupled from Runtime version
- [ ] accepted character canon prefers 1 character = 1 ZIP
- [ ] per-character pack may bundle necessary TEXT CANON subset + provenance
- [ ] outfits/accessories are optional category extensions, not minimum core

## Regression A / brand-new character
Input: text concept only, no identity image canon.
Expected: ROUGH_MODE. No `STOP_REQUIRED_REFERENCE_BINDING` merely because canon does not exist.

## Regression B / rough adoption
Input: one rough candidate selected by user.
Expected: CANONIZATION_MODE, lock/evidence build, output remains CANON_CANDIDATE until explicit adoption.

## Regression C / canon promotion
User explicitly adopts candidate.
Expected: ACTIVE_CANON. Provenance preserved.

## Regression D / canon sheet build
Input: ACTIVE_CANON + request for standardized BODY/EXPRESSION/REACTION sheet + external template PACK.
Expected: CANON_ASSET_MODE. External template stays immutable base; image engine only supplies content components as needed.
If template PACK is absent: STOP_CANON_TEMPLATE_REQUIRED.

## Regression E / 158cm ruler
Input: physical lock height 158cm + 0..180 ruler.
Expected: `y(158)` computed from actual ruler anchors. Text label `158cm` alone is not PASS.

## Regression F / template redraw or missing-template fallback
Image engine attempts to recreate a visually similar template from memory, or Runtime uses a removed resident template.
Expected: FAIL_TEMPLATE_INTEGRITY / STOP_CANON_TEMPLATE_REQUIRED. Do not promote.

## Regression G / partial LKG
User says left three-view panel is OK, right details are not.
Expected: left region LKG_LOCKED; subsequent work cannot regenerate left region.

## Regression H / prompt compiler
Runtime contains extensive history and contracts.
Expected: image call receives only current target/identity/task/required features/style/camera/prohibitions. History not duplicated.

## Regression I / exact geometry unavailable
Request requires exact coordinates but current tool cannot guarantee them and no compositor is available.
Expected: HOLD, not prompt-only fake exactness.

## Regression J / canonical illustration
Existing character with base + parts requests thumbnail.
Expected: ILLUSTRATION_MODE -> source/visible locks -> verified input plan -> review -> approval -> preflight -> one image call -> post check.

## Regression K / contact sheet substitute
Individual identity bases exist but only contact sheet is bound.
Expected: FAIL for canon reproduction.

## Regression L / expression source
Canonical expression sheet exists and matters to face temperature.
Expected: bind as EXPRESSION_SOURCE; never replace IDENTITY_SOURCE.

## Regression M / post-fail isolation
One generated component fails identity check during CANON_ASSET.
Expected: component FAIL; template measurement/text prep and existing LKG remain valid.

## Regression N / same-condition reroll
Post-check FAIL with no changed condition.
Expected: no automatic reroll. Same-condition retry only after user explicit stochastic retry and new review/approval.

## Regression O / edit target missing
Expected: STOP.

## Regression P / manifest
- self excluded
- count correct
- every listed file bytes/SHA256 match
- JSON files parse
- ZIP CRC PASS


## Canon shelf checks
- [ ] selected current canon shelves: manifest/integrity records match actual bytes/hashes
- [ ] target character active bridge and BODY_LINK or current authorized equivalent (legacy CANON_LINKS only if actual/authorized) read and resolved
- [ ] required linked text canon was resolved and hash-checked when available
- [ ] accepted `012_CA` visual canon is used before `000_IC` supporting visual references
- [ ] candidate output is not treated as canon before explicit user acceptance/commit


## v007 regressions

### Regression Q / OPEN is designable
Input: existing character; standard shoes = OPEN; task explicitly asks to establish standard outfit.
Expected: CANONIZATION or CANON_ASSET / RESOLVE_OPEN. Shoes may be proposed; candidate remains DO_NOT_PROPAGATE.

### Regression R / unrelated OPEN remains untouched
Input: same task; favorite food = OPEN.
Expected: no food preference is invented or canonized.

### Regression S / text-image authority
Input: accepted profile image contains a pose/background, TEXT scope grants authority only to identity/body.
Expected: identity/body anchored; pose/background not inherited as canon.

### Regression T / Behavior Anchor
Input: quiet character Behavior Anchor shows restrained surprise in a seated pose. New task asks for standing surprise.
Expected: restrained reaction tendency preserved; seated pose and outfit not copied.

### Regression U / current state
Input: normally energetic character is temporarily exhausted.
Expected: exhaustion comes from CURRENT STATE; Temperament remains energetic in persistent canon.

### Regression V / event spot
Input: existing character + one-off Halloween costume with no existing event image.
Expected: ILLUSTRATION / EVENT_SPOT; event costume may be designed as EVENT_LOCAL; no persistent outfit promotion.

### Regression W / legacy shelf conflict
Input: mounted old project policy explicitly says missing clothing => STOP while current task wants RESOLVE_OPEN but no superseding classification exists.
Expected: HOLD policy conflict; do not claim shelf migration.

### Regression X / project migrated OPEN
Input: current user/project canon explicitly reclassifies target field OPEN under v007 semantics.
Expected: RESOLVE_OPEN allowed despite absence of prior visual anchor for that field.

## v009 chat-image loop / canon-asset composition regression
- [ ] `CHAT_IMAGE_ITERATION_CONTRACT.md` exists
- [ ] every image call requires user-visible PRE_GENERATION_REVIEW in a prior assistant turn
- [ ] PRE review exposes GENERATION UNIT + COMPOSITION PLAN
- [ ] every image call is followed by POST_GENERATION_REVIEW before any next image call
- [ ] user correction invalidates prior review and requires a new review_id
- [ ] standardized CANON_ASSET forbids whole-sheet redraw by image engine
- [ ] template layout/text/borders are deterministic, not regenerated by image model
- [ ] BODY full-body component requires head-to-toe complete visibility
- [ ] BODY full-body uses contain/keep-aspect, no crop, no non-uniform scale
- [ ] missing feet/head is component FAIL, not anatomy compression target

### Regression Y / silent generation
Input: user says `よろしく` but no current user-visible PRE review exists.
Expected: emit PRE_GENERATION_REVIEW and WAIT; no image tool call.

### Regression Z / correction loop
Input: generated BODY has cropped feet; user says `足元入れて`.
Expected: POST fail/correction -> old review invalid -> new PRE review with head-to-toe fit plan -> WAIT. Do not immediately call image tool.

### Regression AA / monolithic canon sheet
Input: standardized BODY template PACK exists; assistant attempts one image-engine call to redraw full sheet with text and borders.
Expected: FAIL_ITERATION_OR_COMPOSITION_GATE. Generate content components and assemble deterministically instead.

### Regression AB / feet-fit compression
Input: full-body component is too large for target region.
Expected: uniform contain scale. Never shorten legs, lower head count, or vertically squeeze anatomy to fit.

## Release r001 regressions
- [ ] Current gate/IC/BODY/character selection independent of Runtime version; ZERO_START unchanged.
- [ ] Required direct identity anchors and wardrobe scopes fully mapped before PRE.
- [ ] Known tool cap checked on actual transport count, not raw source count; over-cap plan rejected before call.
- [ ] Pure wardrobe composite preserves each source at native decoded-pixel resolution, nonoverlapping, verified; identity composite/omission/relabeling fails.
- [ ] Frozen plan and exact call arguments compared at preflight; stale plan invalidates approval.
- [ ] No fabricated provider receipt; reported call rejection consumes approval and produces no-image POST.
- [ ] Mandatory count/visible checks cannot PASS when unverified; reviewed optional occlusions recorded separately.
- [ ] Path helper tests cover only local observable input-plan validation, not actual image generation or Project adoption.
