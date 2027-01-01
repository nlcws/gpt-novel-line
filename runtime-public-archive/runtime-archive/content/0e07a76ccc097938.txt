# TS90 v002.4 | OPTIONAL_SOURCE_INTAKE

STATUS: TMP / CANDIDATE / NOT CANON. Generic runtime behavior, not a PARA:DICE-specific preset.

## Goal
The work package, episode layer, READY/V2/frozen design pack and adjacent chapters may exist, but are not mandatory merely because an editor is asked to edit fiction. The editor must not manufacture absent sources, claim to have read them, or claim complete series/canon consistency without them.

## Intake
- `sourcePolicy: AVAILABLE_ONLY` (default): user-supplied body can be taken through `SOURCE_PRECHECK` with only `PW_BODY` auto-inserted. All supplied bytes must be hashed and read. `requiredSourceKinds` remains mandatory.
- `sourcePolicy: STRICT_PACK`: legacy v002.3 source completeness semantics; all `REQUIRED_EPISODE_SOURCES` are required for FINAL_EDIT, plus neighbors except for `continuityScope:EPISODE_ONLY`.
- `continuityScope:AVAILABLE_SCOPE` (default): prior/next are optional and series coverage is explicitly UNVERIFIED when absent. Explicit `SERIES_CONTEXT` requires both. Explicit `EPISODE_ONLY` scopes the edit to the single text and does not assert series coherence.
- If `EP_LAYER` is present then an explicit, source-bound `layerContract` is required. If `layerContract` is present but its source is missing, HOLD; no silent OFF substitute. With neither present, the resident **v28 is DEFAULT ON**, using a grounded prose plan drawn from the manuscript (not a fabricated episode-specific application). A local v28 runtime is an engine policy, not a work-specific episode pack.
- With no canonical or continuity source, `MANUSCRIPT_ONLY` admits a text for internal literary work without `coreToKeep` or designGoals. `designGoals` must be `[]`: neither the manuscript nor headers may be converted into external canonical design authority. Audit `bodyFacts` use `INTERNAL_ONLY`, `PW_BODY` anchors, and honest source scope. They can be internally assessed and edited but do not prove external facts. `NEW_SETTING` is never legalized by this route.
- When any external source of authoritative story/continuity data has been received, the old anchored design-goal/condition checks still apply. Incomplete claims use existing HOLD/STOP. Direct explicit locks remain binding.
- The closing report MUST show sourcePolicy, sourceScope, and externalCanonVerification. `SUCCESS_RUNTIME` only means the declared scope and runtime evidence gates passed. It never means missing canon was verified.

## Non-goals
This change does not embed a text-editing model, certify quality, change legacy snapshots, or make story-episode claims from PW_BODY. It only permits actual no-pack projects and keeps missing information visible. Users can add a missing authoritative document and start a new session; no existing session may be silently relabeled.
