# v0445 current route (supersedes historical index workload below)

Read `assets/runtime_control/DS90_OPERATIONAL_STATUS_SEPARATION_LOCK_v001.md` at boot. `CONNECTED` is administrative only; Runtime boot is `BOOT_READY` after Runtime checks, while actual Project context is validated only by operations that require it.
Read `assets/runtime_control/DS90_V0445_LINE_RESPONSIBILITY_LOCK.md` and `assets/runtime_control/NOVEL_LINE_HANDOFF_CONTRACT_v001.md` first. Normal design uses minimal v0407 primary tag binding. v0417/v0425/v0426/v0430–v0435 detailed index routes below are optional compatibility/explicit-review references; not boot requirements. Preserve existing workspace and Paper RAM; do not launch routine coverage review. Existing gate/receiver/source obligations remain. Old length/scene target language in samples is non-normative.

# v0442 optional external resources
When an external resource is needed read `assets/runtime_control/DS90_V0442_OPTIONAL_RESOURCE_BRIDGE_LOCK.md`; no new core operation or boot dependency.

# v0441 optional Paper RAM
Read `assets/runtime_control/DS90_V0440_OPTIONAL_PAPER_RAM_LOCK.md` at boot. Check registered default Paper by read only; optional failure does not stop core. Begin RAM updates only during work. For continuing work use `resume_work`; after ordinary design output or other meaningful checkpoints use `checkpoint_work`, then Host readback `verify`. These optional sidecar calls do not change core execution gates.

# v0438 diagnostic maintenance

The resident PKDB mount-smoke diagnostic selects only SOURCE records with a verified SOURCE_LINK binding and SHA payload before attempting K02. This avoids a false failure on historical SOURCE records that intentionally have no embedded SOURCE object. The DB and runtime authority model are unchanged.

# v0435: carry exact-SOURCE review decisions and return unresolved work from existing workspace

Read `assets/runtime_control/DS90_V0435_INCREMENTAL_SOURCE_REVIEW_LOCK.md` at boot. Continue INDEX/DEFER/STRUCTURAL_ONLY only from exact verified source and previous stage-bound workspace; do not call a separate search tool or claim automatic model judgment.

# v0434: DS90 source review reuses exact SOURCE fragments and existing tag intake

- Read `assets/runtime_control/DS90_V0434_SOURCE_REVIEW_RECONCILIATION_LOCK.md` at boot. The optional `source_review[]` is internal to normal design output. It lets DS90 index omissions by fragment key without rewriting source quotations; the mechanical tool does not infer semantic tags, adoption or canonical completion.

# v0433: read exact current SOURCE and audit entire design source for missing item extraction

- Read `assets/runtime_control/DS90_V0433_SOURCE_OMISSION_AUDIT_LOCK.md` at boot. When the current source has been resolved and read, compare the actual source bytes with authored design items through existing `live-update`; an unset source binding means SOURCE-level audit was **not run**, not that no omissions exist. DS90, not the machine, judges semantic relevance and tags.

# v0432: DS90 judges design semantics; compact tag proposals are internally normalized, not invented by code

- Read `assets/runtime_control/DS90_V0432_COMPACT_SEMANTIC_TAG_AUTHORING_LOCK.md` at boot. Normal design output may use compact `tag_proposals`; DS90 selects semantic axes and exact grounded evidence. No new user operation, host automation or semantic completeness claim.

# v0431: DS90 design text facet coverage audit, PROJECT_SEARCH still sole search entrance

- Read `assets/runtime_control/DS90_V0431_DESIGN_TEXT_COVERAGE_LOCK.md` at boot; unresolved lexical clauses do not imply canon truth or complete tag indexing.

# v0430: DS90 design output is the internal tag-update input, PROJECT_SEARCH remains sole search entrance

On normal DS90 design work, select and record source-anchored facets in `DS90_DESIGN_OUTPUT_v001`. The existing `live-update --design-output` turns the result into a v0429 workspace without manual event IDs or revision counters. This is a candidate integration, not a host automatic hook, semantic auto-extraction from arbitrary prose, or PKDB COMMIT. Read `assets/runtime_control/DS90_V0430_DESIGN_OUTPUT_AUTO_INTAKE_LOCK.md` and the v0429/v0428 policies.

# v0429: v0426 live-update writes and resumes v0428 workspace envelope; PROJECT_SEARCH is the single search entrance.
- Read `assets/runtime_control/DS90_V0429_DESIGN_WORKSPACE_LIFECYCLE_LOCK.md`; this is candidate staging, not persistent host memory.

# v0428 PROJECT_SEARCH workspace stage auto-binding; Runtime philosophy and PROJECT_SEARCH-first retained
# v0426 Incremental design-stage tag staging; verified design-pack auto-ledger retained; PROJECT_SEARCH first

- Always read `assets/runtime_control/DS90_RUNTIME_PHILOSOPHY_AND_OPERATIONAL_PRINCIPLES_v002.md` as a governing principle document; it records Runtime purpose and operating philosophy, not proof that every target behavior is implemented.
- For project/design lookup, consult `PROJECT_SEARCH` before standard/generic search. External/out-of-scope and unavailable-gateway cases stay explicitly distinguished.
- Public normal search, source verification, and input proposal: `PROJECT_SEARCH`.
- K01/K04 verify current SOURCE bytes; K02 is explicit source-object fallback; K03 is proposal-only.
- These are internal stages of one runtime session. Do not keep parallel user-facing search paths.
- `000_C` and PKDB CORE remain existing independent dependencies; no live record counts in the control shelf.
- For design revision tag replacement, read `assets/runtime_control/DS90_V0424_VERIFIED_TAG_RECONCILIATION_LOCK.md`. This is a narrowly scoped internal handoff step, not a new search interface.
- For a design-time change/withdrawal, use the internal staged update rule `assets/runtime_control/DS90_V0426_LIVE_DESIGN_TAG_STAGE_LOCK.md`. Candidate-only; not live DB or host search.
- For normal handoff preparation, read `assets/runtime_control/DS90_V0425_VERIFIED_PACK_AUTO_LEDGER_LOCK.md`: validated PACK -> auto-generated exact tag ledger -> existing handoff. Do not invent SOURCE role or placement.

---

# v0407 candidate startup addition

- Search is one PROJECT_SEARCH operation via host-bound PKDB_UNIFIED_SEARCH_v003.
- `src/skills/projectSearch.js` + `src/validation/pkdbTagBinding.js` are ALWAYS_READ.
- Design registrations/modifications cannot pass without search_terms + SOURCE locator db_link.
- Tag pending is NOT DB commit. Existing K01 and K04 source proof remains valid and unchanged.
- Core v009 -> Core gateway v010 is candidate only. No current 000_C changes.

---

# DS90 v0406 Shelf + PKDB Origin + Construction Unit Runtime Load Order

## Always

1. `START_HERE.js`
2. exported `READ_ORDER` from `src/runtime/program.js`
3. every path in `ALWAYS_READ` from `src/boot/validator.js`
4. every path returned by `requiredReads(operation)`
5. build the operation plan
6. execute pending HOST action and resume only with the exact verified result
7. let `src/runtime/terminal-authority.js` own final PASS/STOP

## Current runtime locks

- `assets/runtime_control/DS90_V0406_CONSTRUCTION_UNIT_STANDARD.md`
- `assets/runtime_control/DS90_V0406_CONSTRUCTION_UNIT_MACHINE.json`
- `src/validation/constructionUnit.js`

- `assets/runtime_control/DS90_V0402_000C_SHRINE_MAINTENANCE_LOCK.md`
- `assets/runtime_control/DS90_V0402_000C_SHRINE_MAINTENANCE_MACHINE.json`
- `assets/runtime_control/DS90_V0405_TURN_ROLE_CONTINUITY_LOCK.md`
- `assets/runtime_control/DS90_V0405_TURN_ROLE_CONTINUITY_MACHINE.json`
- `assets/dsgn_infra/04_MODULE/common/DS90_MOUNT_TRANSFER_USER_EXPLICIT_GATE_LOCK_v0402.md`
- `assets/runtime_control/DS90_V0401_CURRENT_SOURCE_LOCATOR_LOCK.md`
- `assets/runtime_control/DS90_V0401_CURRENT_SOURCE_LOCATOR_MACHINE.json`
- `assets/runtime_control/DS90_V0400_SHELF_PKDB_TAG_LOCK.md` (retained base operation law)
- `assets/runtime_control/DS90_PKDB_HOST_ADAPTER_V2_HARDENED_LOCK_v0309.md`
- `assets/runtime_control/DS90_PKDB_HOST_ADAPTER_V2_HARDENED_MACHINE_v0309.json`

The v0309-named pair remains active hardening. The v0400 pair defines the restored shelf + PKDB TAG base. v0401 defines the schema-legal current SOURCE locator bridge. v0402 adds the 000_C shrine maintenance and user-explicit transfer authority gates.


## Current optional reference assets

- New-project / external-context setup: `assets/templates/COMMON_OPERATION_TEMPLATE_V2.md` (2026-08-18 logical-card / ZIP-story-pack sync)
- Novel-quality lookup: `assets/dsgn_infra/03_REFERENCE/quality/904_小説制作絶対指針/CURRENT_READ_FIRST.md` (includes current card/pack model)

Neither is an always-read project story canon. The 904 entry is resolved through the DSGN lookup/index path only when quality, heat delivery, card reproducibility, or responsibility-boundary inspection requires it.

## Project knowledge route

```text
DS90 operation
-> DS90 INDEX / SEARCH
-> explicit machine intent
-> K01 PKDB_ACCESS
-> SOURCE locator record with safe current-mount relative payload.locator
-> K04 SHELF_READ
-> exact shelf bytes verified/read
-> design validation
```

URI/archive SOURCE locators never become K04 current shelf authority. K02 SOURCE MATERIALIZE is explicit fallback only.

## PKDB input / commit boundary

K03 may produce proposals after current-run evidence is complete. DS90 does not commit PKDB. MT00/Nul remains the DB commit lane. The runtime does not bypass `PKDB_RECORD_SCHEMA_v004` by direct record-file edits.

## Specialist routes

Normal routes resolve current 000_C proof before invocation: MT00 for mount transfer, SP00 for pack cutout, MT00_BOOTSTRAP_EA for first mount bootstrap, PW90 receiver checker for pack receipt, PW90 for writing, TS90 for revision.

Older-version filenames may remain in Runtime only when their constraints are still actively read. Release change logs and superseded operation history remain in the separate Update-History artifact.

## Retained active baselines

Older-version filenames remain in Runtime when their constraints are still actively read. Origin labels do not make them release history.

For the explicit DS90 minimum PACK_CUTOUT fallback, the retained active path set includes:

- `assets/dsgn_infra/04_MODULE/packager/pack_cutout_module_v1.md`
- `assets/dsgn_infra/04_MODULE/packager/PACKAGER_CURRENT_ROUTE_V2_v0194.md`
- `assets/dsgn_infra/03_REFERENCE/layer/layer_alias_to_current_keys_v0194.md`
- `assets/dsgn_infra/04_MODULE/common/NOVEL_LINE_FINAL_CORE_LOCK_v001.md`
- `assets/dsgn_infra/04_MODULE/common/DS90_PW90_ARTIFACT_HANDOFF_JOINT_LOCK_v001.md`
- `assets/dsgn_infra/04_MODULE/common/ARTIFACT_EQUALS_FULL_CONVERGENCE_LOCK_v020.md`

Fallback bundle assembly retains the established sequence: `ready / V2 / world_axis_layer_binding / episode_layer_activation / layer / crosscheck / frozen / execution queue / sources`.


DS90 v0412: `CARD`時は上流設計の `designerChangeSet.*.search_terms[]` を正とし `src/validation/upstreamTagInheritance.js` で話カードへの継承を検査する。話カードからDBタグを生成しない。未登録状態を保持する。


DS90 v0414: 上流設計タグから `tagLinkQueue` を生成し、移管まで永続台帳として保持。設計側がPKDB既存COMMIT入力を組み立てる。話カードは上流タグを参照するだけ、Nulは完成入力で既存の移管処理を行う。`src/tools/ds90_pkdb_handoff.py` はDS90指定の保存先／現行棚／PKDB COREを使用する。


DS90 v0415: ordinary design-candidate ZIP intake is a separate on-demand route.
Read `assets/runtime_control/DS90_V0415_DESIGN_PACK_INTAKE_LOCK.md`, then
`src/tools/ds90_design_pack_intake.py` only for such an input. The returned
`PASS_INTAKE_ONLY` is NOT a design PASS and never creates a commit queue.

DS90 v0416: after an ordinary design PACK passes v0415 intake, `request` can preserve unresolved SOURCE decisions. A v0414-compatible queue requires the separate explicit decisions and host-attested adoption gate; `assets/runtime_control/DS90_V0416_SOURCE_BINDING_GATE_LOCK.md` is invoked only when preparing such transfer.

DS90 v0417: For new/modified design items, use `assets/runtime_control/DS90_V0418_DESIGN_KNOWLEDGE_INDEX_LOCK.md`
`assets/runtime_control/DS90_V0417_DESIGN_TAG_FACETS_LOCK.md` before CARD/PACK and DB-link handoff. Proposed tags are grounded in design evidence, are never automatically reconstructed from cards, and are checked for AND/reverse lookup value. Existing intake of legacy candidate packs remains compatible.

- When revising an existing design PACK, provide the previous PACK to the ordinary design-pack intake for an in-line read-only tag/usage delta. Do not claim that PKDB has been updated until independently verified COMMIT evidence exists.

- v0428 mandatory: `assets/runtime_control/DS90_V0428_PROJECT_SEARCH_WORKSPACE_LOCK.md`; do not claim host-wide automatic persistence.
