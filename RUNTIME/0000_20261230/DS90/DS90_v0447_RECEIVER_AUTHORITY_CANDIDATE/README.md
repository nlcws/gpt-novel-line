# v0447 candidate | current G / receiver authority

## 2026-12-12 operational-status separation test overlay

This local test candidate removes `BOOT_CONNECTED` as a Runtime state. Runtime boot is `BOOT_READY` when Runtime checks pass, regardless of administrative Project status or whether Project context is supplied. Project G/dispatch/PKDB/mount/scope evidence is validated only by operations that require Project knowledge; missing evidence yields `PROJECT_STOP` for that operation while the Runtime remains boot-ready. `CONNECTED` is never read or derived as a Runtime control input.

The overlay adds `src/runtime/project-context.js`, a mandatory-read separation lock, and operation-based terminal classification. It preserves the v0447 distribution line and the v0435 session compatibility identifier. This is a local test candidate, not an official promotion. The distribution remains testless; regression test source/results are kept outside the Runtime ZIP.

Read `assets/runtime_control/DS90_V0446_COMMON_C_GATE_LOCK.md` before boot. Previous placement rules are historical where contradictory. No external dependency added.

# v0445 candidate | line responsibility
Current rules: `assets/runtime_control/DS90_V0445_LINE_RESPONSIBILITY_LOCK.md`, `assets/runtime_control/NOVEL_LINE_HANDOFF_CONTRACT_v001.md`. Prior release notes below are historical. Detailed tag authoring is not a normal task; existing tools and Workspace compatibility remain. Design-only supply coefficient; no downstream numeric targets.

# v0444 candidate | Origin restored ZERO START
The v0443 origin-free experiment is retired. The original v001 gate and portable origin recovery contract are restored, with the original origin text unmodified. ZERO START retains all four semantic shelves and the origin-only PKDB. Origin-only smoke uses ACTIVE logical-id lookup, not an invented search tag. Paper RAM and Optional Resource Bridge are unchanged. The v0435 runtimeVersion is the retained session compatibility identifier, not the distribution release.

# v0442 candidate | Optional Resource Bridge convergence

On-demand shared portable validator and DS90 key adapter; dedicated Paper RAM remains separate. See `assets/runtime_control/DS90_V0442_OPTIONAL_RESOURCE_BRIDGE_LOCK.md`. No core dependency or provider execution.

# v0441 candidate | Paper RAM ordinary-work integration

Optional Host-facing `resume_work` and `checkpoint_work` reuse the existing DESIGN_WORKSPACE and Paper request adapter. Boot is read-only; no new core operation or automatic Host hook. See `assets/runtime_control/DS90_V0440_OPTIONAL_PAPER_RAM_LOCK.md`.

# v0440 candidate | Optional Paper RAM operation convergence

Project × DS90 shared work state; boot read-only; normal work updates; explicitly requested separate/instant Paper only; visit read-only; rally observation never controls count. See `assets/runtime_control/DS90_V0440_OPTIONAL_PAPER_RAM_LOCK.md`.

# v0438 candidate | source-review replay guard + PKDB mount-smoke fixture correction

Same INDEX item ID is not sufficient for NOOP: normalize and compare current kind, design state and facets. Changed replay must use the existing explicit item edit/retire path. No new operation, DB write or project control change. Retains testless distribution and JS session compatibility with v0435.

# v0438 maintenance note

The PKDB mount-smoke diagnostic now selects only confirmed SOURCE records with `SOURCE_LINK`, so the K02 materialization check does not choose legacy SOURCE records that have no bound source object. This changes the diagnostic fixture selection only; it does not change DB records, SOURCE data, K01/K02 semantics, or COMMIT authority.

# v0436 candidate | testless distribution of DS90 v0435

**v0436 packaging-only:** Removes runnable bundled regression test suites from the root `test/` and the mount-transfer backpack, and removes obsolete test npm scripts and test-cache cleanup. The v0435 `src/` runtime implementation, policies, sample/source reference assets, and operational diagnostic tools remain byte-identical. `test/` is retained as an **empty directory only** for compatibility with the existing v0300 ZIP shape contract.

This package **does not independently certify** an external test run. The removed test suite is not included and cannot be rerun from this distribution. ZIP integrity and runtime import/boot checks can be performed without the suite.

# v0435 candidate | DS90 SOURCE review decisions continue without repeat checks

**v0435:** The existing design workspace now carries integrity-bound SOURCE review decisions and exact-source item bindings between partial design outputs. INDEX, DEFER and STRUCTURAL_ONLY are retained; source changes, stage changes and intentional retirement cannot falsely count as current verification. `DESIGN_SOURCE_REVIEW_NEXT.json` offers up to 64 still-unreviewed fragments. This does not automate AI semantic judgment, prove completeness or write to PKDB. See `DS90_V0435_INCREMENTAL_SOURCE_REVIEW_LOCK.md`.

# v0434 candidate | DS90 source-review decisions reach existing tag intake without recopying evidence

**v0434:** Optional source-bound `source_review[]` inside normal design output lets DS90 select tags for missing SOURCE fragments using verified fragment keys or unambiguous exact SOURCE quotes. The Runtime reuses actual verified source text and locator, validates candidates through existing v0430/v0426 paths, and records deferred/structural decisions without claiming semantic completeness. No new user-facing command or DB write. See `DS90_V0434_SOURCE_REVIEW_RECONCILIATION_LOCK.md`.

# v0433 candidate | Audit design omissions against actually read current-source bytes

**v0433:** Optional source-bound comparison inside existing `live-update --design-output` distinguishes a wholly unextracted SOURCE fragment from an already extracted but locally untagged fragment, including current-shelf locator, SHA-256 and line numbers. This detects omissions that item-only v0431 auditing could never see. It requires explicit exact current-shelf source context internally and does not auto-select or auto-adopt semantic tags. No new public search operation, PKDB changes or host-installed automatic invocation. See `DS90_V0433_SOURCE_OMISSION_AUDIT_LOCK.md`.

# v0432 candidate | DS90 semantic tag authoring without redundant nested facet handwork

**v0432:** Existing `live-update --design-output` accepts an *optional* compact `tag_proposals[]` alternative to `facets`: DS90 decides the tags from source evidence; the Runtime groups axes, reuses exact literal quotes, rejects unsupported aliases/quotes and routes through the same v0430 intake, v0431 coverage and v0426 candidate workspace. No extra caller-facing search input or DB mutation. Does **not** implement unrestricted automatic NLP tagging or host-installed continuous model execution. See `DS90_V0432_COMPACT_SEMANTIC_TAG_AUTHORING_LOCK.md`.

# v0431 candidate | DS90 checks facet witness coverage during normal design-output intake

**v0431:** Existing `live-update --design-output` now writes a `DESIGN_TAG_COVERAGE_AUDIT.json` alongside the already-produced workspace. It highlights prose fragments with no local facet quote and literal, explicitly labelled candidate tags, without auto-adopting them. DS90 uses its own semantic judgment to resolve coverage warnings; the machine audit does not prove exhaustive semantic tagging. No extra user-facing search entry, extra input ledger, PKDB mutation, or host hook. See `DS90_V0431_DESIGN_TEXT_COVERAGE_LOCK.md`.

# v0430 candidate | DS90-authored design results flow into live workspace without manual event ledgers

**v0430:** Existing `live-update` accepts `--design-output` with source-grounded DS90 design items. The adapter generates event IDs/revisions, skips unchanged items, retains partial results and explicit retirement, and emits the same v0429 workspace for `PROJECT_SEARCH`. Meaningful facets still require DS90 judgment; this does not claim complete free-text tagging or host-installed automatic hooks. See `DS90_V0430_DESIGN_OUTPUT_AUTO_INTAKE_LOCK.md`.

# v0429 candidate | Existing live-update outputs and resumes PROJECT_SEARCH workspace

**v0429:** Existing `live-update` writes `DESIGN_WORKSPACE.json` without a second manual conversion step. Next updates can use `--workspace` instead of manually extracting stage JSON; project/revision/SHA/evidence validation remains. PROJECT_SEARCH is the only search entrance. No host persistence, DB write, or automatic cross-chat recovery. See `DS90_V0429_DESIGN_WORKSPACE_LIFECYCLE_LOCK.md`.

# v0428 candidate: PROJECT_SEARCH binds current design-workspace stage

**v0428:** If the verified current project context carries `externalContext.designWorkspace` (stage + revision + digest), PROJECT_SEARCH automatically binds its stage, with no separate `designLiveState` in the request. No host persistence, PKDB mutation or global-freshness guarantee. See `DS90_V0428_PROJECT_SEARCH_WORKSPACE_LOCK.md`.

**v0427:** optional, project-bound `designLiveState` can be included in the same `PROJECT_SEARCH` response as the real PKDB candidates, in a **separate, clearly uncommitted** section. No new public search tool, no DB/000_C changes, no automatic host hook. Search results from the live stage are not promoted to canon or treated as registered PKDB records. See `DS90_V0427_PROJECT_SEARCH_STAGE_BRIDGE_LOCK.md`.

# v0426 candidate: incremental design-stage tag staging; v0425 auto-ledger retained

**v0426:** DS90 design changes can update a candidate tag index one event at a time without packaging previous/current design ZIPs for every change. Grounded facet values generate searchable axis tags; change and retraction deactivate obsolete active terms while preserving history. This runs as an internal `live-update` action inside the existing `ds90_pkdb_handoff.py`. It does not autonomously extract all semantics from free text, query PROJECT_SEARCH, write the real PKDB, or claim live host integration. See `assets/runtime_control/DS90_V0426_LIVE_DESIGN_TAG_STAGE_LOCK.md`.


**v0425: no duplicate manual tag ledgers for verified design PACKs.** Existing `ds90_pkdb_handoff.py prepare` now accepts `--current-design-pack`, optional `--previous-design-pack`, an explicitly established `--source-prefix`, and optional declared `--source-role`. It derives previous/current tag ledgers from verified design contents and checks exact current SOURCE bytes in the chosen shelf, then invokes the v0424 proof and existing PKDB CORE v012 handoff. Missing source placement, role for new sources, unverifiable old design, or retired tags without prior proof STOP. This is an internal handoff improvement, **not** an alternate search interface, automatic COMMIT, or claimed live sync. See `assets/runtime_control/DS90_V0425_VERIFIED_PACK_AUTO_LEDGER_LOCK.md`.

**v0424 (retained): source-tag reconciliation at existing handoff.** The v0423 design delta could identify deprecated tags, but the v0414 handoff merged existing and incoming tag sets by unconditional union. This candidate adds an opt-in, verified two-PACK/two-ledger replacement route inside `ds90_pkdb_handoff.py prepare`, using current mounted PKDB CORE for schema/lineage/commit-request validation. It refuses partial provenance, stale DB tag/SHA, moved or retired source locations, and unmaterialized SOURCEs. **No automatic COMMIT, no DB/control-shelf mutation, no new search interface.** See `assets/runtime_control/DS90_V0424_VERIFIED_TAG_RECONCILIATION_LOCK.md`. Full auto real-time registration remains unimplemented.

**v0419: DS90 indexes world and design nodes, plus independent per-episode usage relations for design-time AND/reverse lookup.**
The optional v0417 `04_DESIGN_TAG_FACETS.json` records evidence anchors for additional terms in an ordinary design PACK and is mechanically checked by intake. No arbitrary tag-count target, no invented canon or inferred SOURCE status. Legacy candidate PACK intake remains supported without facets.


**Mount replacement candidate. v0407 search contract retained; registration queue validation hardened.** Retains v0406 user-turn / design canon / specialist boundaries.
- v0421 search preference: for project internal facts/tags/usage/HOLD/SOURCE use existing `PROJECT_SEARCH` before any standard/generic search. Generic search is only for external/out-of-scope needs or an explicitly identified gateway limitation, without claiming project-source verification. This is a routing instruction, not host integration or an adoption gate.
- `PROJECT_SEARCH` routes ordinary `検索`, `索引`, `まとめ検索` to one `PROJECT_SEARCH` host action backed by `PKDB_UNIFIED_SEARCH_v003`.
- `TAG_SEARCH` remains compatibility query for existing K01/K04 contracts, not the default user search.
- `PROJECT_SEARCH` returns **candidates only** and does not impersonate canon confirmation or K04 source reads.
- For design operations, every `designerChangeSet.registrations[]` / `modifications[]` requires explicit `search_terms` and `db_link` to a SOURCE artifact.
- `tagLinkQueue` is uncommitted, with either `PENDING_ARTIFACT` or `PENDING_COMMIT`; do not claim DB registration until MT00 COMMIT verification.
- DS90 cannot directly execute Python or write project ZIP in chat; host supplies actual gateway result and existing K04 verifies selected SOURCE bytes.

**v0423 internal design revision reconciliation:** When a prior design PACK is available, the existing design PACK intake compares both independently verified packages in one call. It identifies added/updated/retired tags, source changes, design-state changes and per-episode usage updates. This is a pending reconciliation plan, NOT a live PKDB sync or canon adoption. Previous-pack identity is only partially established by common episode/design IDs; mismatched provenance requires explicit review. No new public search entrypoint or K tool is introduced.

**v0422: Runtime philosophy is now a mandatory boot/read-order document.** It preserves the user-directed principles for generic Runtime identity, one public search entrance (`PROJECT_SEARCH`), comprehensive design-time tagging, timely tag/relationship updates, human+AI total-work optimization, control/data separation, reuse of existing capabilities, and honest separation between design goals and implemented behavior. This is a principle document, not a claim that all target behaviors are already implemented.


**v0422 philosophy correction (document v002):** Supporting or managing Runtime through another Runtime is permitted and valuable when it reduces human and AI operational burden. This is a principle correction only, not an implementation-complete claim.


---

# DS90 v0406 NLCORE Shelf + PKDB Origin + Construction Unit Runtime

STATUS: `MOUNT_SWAP_READY_NOT_AUTO_ACTIVE`
VERSION: `v0447`
RUNTIME_LINE: `DS90_v0447_RECEIVER_AUTHORITY_CANDIDATE`

## Definition

```text
DS90 v0406
= v0402 shelf + PKDB locator + 000_C shrine runtime
+ common operation template V2 current-sync
+ 2026-08-18 logical-card / ZIP-story-pack semantics sync
+ story-layer execution canon unified on v28 (v21 = lineage reference)
+ CHARACTER_DESIGN / WORLD_AXIS / WORK_PROFILE / BAND_PROFILE embed semantics retained
+ 904 novel-quality lookup reference integration
+ v0309 trusted skill/runtime hardening retained
```

v0400 restored v0301 shelf operation and DS90-side INDEX/SEARCH on the v0309 hardened runtime. v0401 corrected the locator representation to the existing legal SOURCE record shape. v0402 keeps that route and hardens the control-shelf operation boundary: `000_C` is USE_ONLY in normal work, while user-fired transfer or user-approved maintenance may rebuild and replace it. v0403 changes no shelf/PKDB/000_C authority. The current artifact revision synchronizes the project-start template and 904 lookup reference to the 2026-08-18 logical-card / ZIP-story-pack model and makes v28 the explicit story-layer execution canon for the designer line (v21 remains lineage reference only): talk-card carrier shape is not globally fixed, PW90 reception is artifact-based, and SP00 projectlocked shape is the canonical high-reproducibility line rather than the minimum receiver line.

## Project knowledge authority

```text
project shelf = source / canon authority
TAG           = meaning label / lookup key
PKDB          = TAG / alias / locator backend
SEARCH        = DS90 query intent
INDEX         = DS90 location resolution
```

Normal route:

```text
user request
-> DS90 INDEX / SEARCH
-> explicit machine intent
-> K01 PKDB_ACCESS
-> schema-legal SOURCE locator record
   payload.locator = current project mount relative path
   payload.sha256  = exact shelf source SHA
-> K04 SHELF_READ
-> exact current shelf bytes + byte-length / UTF-8 verification
-> recomputed shelf SHA-256 must equal locator SOURCE `payload.sha256`
-> DS90 design / check / card / log
```

`SEARCH_TERM / ALIAS / CANONICAL_NAME / RECORD_ID / LOGICAL_ID` are supported DS90 machine lookup kinds. PKDB ACCESS must not invent query meaning from natural language.

A URI/archive SOURCE locator such as `legacy-archive://...` is not current shelf authority. K02 `SOURCE_MATERIALIZE` remains a hardened compatibility/fallback lane and requires explicit fallback permission.

## Shelf operation restore

`021_G / 022_B / 024_V / 028_H / other existing project shelves` remain normal project shelves. Do not delete, thin, or replace them because PKDB exists.

021_G may retain design bones, long-form design, part/chapter/episode design, CURRENT, HOLD, story cards, story packs, story layers, templates, samples/canonical examples, source references, and project-specific semantic chains according to project operation.

## Runtime / host boundaries retained

- dependency-graph Skill runtime
- explicit HOST actions and exact resume
- current `000_C` dispatch proof
- K01 resident execution/consumer binding, authority flags and delivery-count checks
- K02 exact snapshot binding and byte verification
- K03 proposal-only PKDB input; DS90 owns tag/content decisions; MT00/Nul performs final COMMIT as the assigned transfer operator, not design authority
- K04 exact requested current-shelf byte read
- terminal authority / report separation
- session integrity / canonical replay
- target-specific specialist PASS proof
- declared negative-path STOP remains non-overrideable

## PKDB input policy

Standard v0403 locator maintenance uses the unchanged v0402 schema-legal fields:

- top-level `aliases[]`
- top-level `search_terms[]`
- `record_type = SOURCE`
- `payload.source_role`
- `payload.locator` as a safe current-mount relative path
- `payload.sha256`
- optional `payload.media_type` / `payload.selection`
- necessary minimal relation/reference only when genuinely required

World/character/plot/story full text is not rebuilt into PKDB as the standard operation. DS90 owns the PKDB input content and may produce `PKDB_INPUT_PROPOSAL`. In the current mount-transfer workflow MT00/Nul performs the final batch COMMIT as an operational assignment, not exclusive authority over tags or design. Direct editing of PKDB record files is forbidden.

## Boot / read order

1. Read `START_HERE.js`.
2. Follow `READ_ORDER` from `src/runtime/program.js`.
3. Read every `ALWAYS_READ` path from `src/boot/validator.js`.
4. Read operation-specific paths.
5. For project work, verify current `000_C` start gate / dispatch and mounted PKDB capability.
6. On every user turn after BOOT, apply `evaluateUserTurn()` / TURN_GATE before any generic response path.
7. Resolve source through DS90 INDEX/SEARCH -> K01 -> current SOURCE locator -> K04 current shelf read.
8. Resume only from the exact pending host action result.

## Release boundary

v0400 and later separate execution and release history. Runtime contains execution material; Update-History contains migration/diff/validation/rollback material and is not required on a normal execution mount.

## Validation

A release is valid only after current manifest/checker, runtime/negative tests, ZIP/CRC/path checks and mount-boundary checks actually pass. Do not claim unexecuted validation.

## Retained novel-line / packager contracts

v0403 does not remove the established novel-line and PACK_CUTOUT contracts. The active retained set includes:

- `assets/dsgn_infra/04_MODULE/packager/WORLD_AXIS_LAYER_BINDING_SCHEMA_v1.json`
- `assets/dsgn_infra/04_MODULE/packager/EPISODE_LAYER_ACTIVATION_SCHEMA_v1.json`
- `assets/dsgn_infra/04_MODULE/common/NOVEL_LINE_FINAL_CORE_LOCK_v001.md`
- `assets/dsgn_infra/04_MODULE/common/DS90_PW90_ARTIFACT_HANDOFF_JOINT_LOCK_v001.md`
- `assets/dsgn_infra/04_MODULE/common/ARTIFACT_EQUALS_FULL_CONVERGENCE_LOCK_v020.md`

These remain execution contracts, not v0401 release-history payload.


## Current common template / quality reference

- `assets/templates/COMMON_OPERATION_TEMPLATE_V2.md` is the current new-project setup template, synchronized on 2026-08-18 to the logical-card / ZIP-pack receiver model. It is not an always-read project canon and is loaded only for external-context/new-project setup.
- `assets/dsgn_infra/03_REFERENCE/quality/904_小説制作絶対指針/CURRENT_READ_FIRST.md` is the designer lookup entry for the 904 quality bundle. It supplies quality/heat/process-responsibility principles plus the current logical-card / ZIP-pack model, but does not override current runtime mechanics or project canon.
- The three historical packs inside the 904 bundle remain legacy comparison/reference material and are never auto-loaded as current story-card or PW90 authority.


## 000_C shrine-style operation

Normal state is `USE_ONLY`. The shelf is not treated as technically immutable; it is operationally touched only inside a user-gated event.

- MOUNT_TRANSFER: the user explicitly requests or approves transfer, then MT00 may rebuild `000_C` as part of the transfer.
- MAINTENANCE: DS90/runtime presents target, reason, and change scope, then explicit user approval opens a one-event maintenance window.
- `DESIGNER_AUTO` and `RUNTIME_AUTO` cannot start MOUNT_TRANSFER.
- after rebuild, dispatch targets/SHA, resident lanes, control gates, HANDOFF/AUDIT evidence, and mount shape are validated before returning to USE_ONLY.

## v0405 runtime delta

- emits `PKDB_QUERY_SCHEMA_v003`;
- intersects required PKDB clauses as AND instead of union;
- uses a 5000-record default delivery ceiling for broad candidate retrieval;
- uses `PAYLOAD_ONLY` as the normal SOURCE locator projection to keep broad high-recall search transport light; requests that can create/supersede PKDB records force `FULL_RECORD`;
- recognizes the fixed portable origin `LID-PORTABLE-5000-ORIGIN` as bootstrap/recovery principles supplied by the mounted control/PKDB layer.

- adds a per-user-turn role continuity gate: successful BOOT keeps DS90 control active until explicit user role change; declared specialist handoff owns only that task and returns control to DS90;
- treats operation-router `UNKNOWN_OPERATION` as DS90 role continuation, never as permission for ordinary ChatGPT fallback;
- distinguishes write persistence (`persistenceAuthority`) from conversational role continuity (`roleContinuity`);
- routes clear prose-writing intent to the PW90 boundary and clear revision intent to the TS90 boundary without letting DS90 write/revise by generic fallback.


## v0406 major story-design delta (new-story default)

- Larger **episode construction unit**: derive the episode boundary from a coherent decision and its visible consequences, not from small incidents or fixed scene counts.
- Every new story card (`designGeneration: NEW`) must carry `constructionUnit` with story-arc partition rationale, scene-by-scene entry/friction/choice/consequence/exit/transfer, pressure threads, world and person constraints, material-use ledger, layer bindings, and episode entrance/exit.
- `EPISODE_PACK` validates all new-story units and the cross-episode handoff/series closure. Structural checks are executed in `src/validation/constructionUnit.js`.
- 1.30 is **guidance for available construction capacity** (e.g., 17k prose target -> estimated 22.1k design capacity); it is not an output quota, a hard acceptance bound, nor evidence of actual prose quality. Precision-built cases can differ.
- Every material in the declared scope is assigned `ON_PAGE`, `OFF_PAGE_CAUSAL` or `DEFERRED_ACTIVE` with its effect. Showing everything in the prose is **not** required. Discarding without accounting is forbidden.
- Existing cards not marked `NEW` or explicitly opted in remain valid. New-work defaults are recorded in this Runtime and its additive template (the inherited canonical 151 template is unchanged). Project-specific story settings belong only to external mounts.
- The runtime does **not** replace PW90/SP00/TS90, does not rewrite project mounts, does not certify prose length or aesthetic success.

See `assets/runtime_control/DS90_V0406_CONSTRUCTION_UNIT_STANDARD.md` for the active design law and `assets/runtime_control/DS90_V0406_CONSTRUCTION_UNIT_MACHINE.json` for the machine-readable fields.

## v0408 incremental hardening

- When `designerChangeSet.modifies_existing_items` is explicitly true, an empty `modifications[]` is STOP. False with entries or nonboolean markers also STOP. Existing callers without this optional marker remain compatible.
- PKDB CORE v011 materializer aggregates multiple design items into one SOURCE-level tag union, keeping original item-level audit entries. Registration remains pending until MT00 COMMIT.
- No change to existing search action/result schemas or the project story canon.

## v0409 scope fix (2026-11-21)

For project-local AUTO search with a literal term and includeText=true, do not silently accept text_skipped when shelfPrefixes is omitted. The host must resolve current semantic shelf roots via the explicit current project mount manifest and verify actual shelf-file SHA; missing/changed mounts STOP. Returned scope_resolution proves which files were included. DS90 v0409 rejects a response with missing literal results or fabricated scope proof. No NET search, no canon promotion, no changes to tagging/queue semantics.

Backend: PKDB_CORE_v012 (separate resident core dependency in 000_C), with unified search packet v003 preserved. DS90 is always an independent standalone mount and is never copied into C.

## v0410 limited hardening (2026-11-21)

- `PACK_CUTOUT` is normally delegated to SP00 through `SPECIALIST_HOST`. That path remains unchanged, and is **not** silently judged by DS90's tag validator.
- When the explicit `forceDs90MinimumRoute=true` uses the limited DS90 fallback, the pending design item tag and SOURCE locator binding gate now applies. Missing `search_terms` or `db_link` is STOP, not PASS.
- This gate produces only a pending tag queue, not a DB commit. User/project canon, MT00, PKDB core and 000_C are not modified by this runtime update.
- The current G operational-route pending records remain uncommitted until independent authorized MT00 COMMIT evidence exists.

## v0412 upstream design tags -> card -> source queue (2026-11-21)

- Design-stage `designerChangeSet.registrations[] / modifications[]` supplies authoritative tags. Do not invent or derive design/DB tags from cards.
- `CARD` receives a downstream projection of these existing terms. `src/validation/upstreamTagInheritance.js` checks equality, search ID, and locator; mismatches STOP rather than mutating either source.
- The `tagLinkQueue` always uses `designerChangeSet.*.search_terms` and retains `UNCOMMITTED`; a verified card projection is not a PKDB COMMIT.
- No change to SP00 packager authority, MT00 transfer packaging, the PKDB core or G. Automatic propagation into all real episode-pack files is outside this narrowly verified correction.

## v0411 historical note (superseded)

v0411 incorrectly derived DB/SOURCE terms from card metadata. That direction is prohibited from v0412 onward. The earlier implementation and its tests are not active.


## v0414 DESIGNER-owned durable tag ledger and transfer request (new)

- Design-time `designerChangeSet` is the only source of tags. `tagLinkQueue` reflects it; CARD and downstream packs inherit tags and do not back-generate DB updates.
- DS90 `src/tools/ds90_pkdb_handoff.py stage` can persist each approved queue to a portable JSON ledger. Exact duplicates are idempotent; a conflicting rewrite needs `--replace-item` (explicit). No mutation of 000_C or mounted DB.
- `prepare` takes this ledger, **final materialized project shelf files**, current PKDB volume root and mounted PKDB core. It checks SHA / registered SOURCE identity, groups several design items into one SOURCE, preserves existing indexed tags, and builds **PKDB_COMMIT_REQUEST_v001** without executing COMMIT.
- `source_role` for a new SOURCE must be explicitly decided by DS90 using the existing PKDB enum. For an existing SOURCE, its committed role may be reused directly; invalid roles STOP. The current control shelf's `OPERATIONAL_ROUTE_NONCANON` label is **not** a SOURCE role; never infer a replacement.
- Nul/MT00 receives the ready-to-commit input and performs its **existing** DB_COMMITTER action and transfer-pack job. This version does not modify MT00, C, G, PKDB core or mounted volumes.
- If no source changes require COMMIT, `NO_CHANGES` is reported without fabricating a record.
- The `stage` and `prepare` commands are used only with explicit artifacts and mounts available in the host environment, and do not imply conversational cross-chat persistence on their own.

### Machine commands (host workspace, not user-side manual operation)

```text
python3 src/tools/ds90_pkdb_handoff.py stage --queue <tagLinkQueue JSON> --ledger <previous ledger JSON> --out <new ledger JSON>
python3 src/tools/ds90_pkdb_handoff.py prepare --ledger <new ledger JSON> --shelf-root <final materialized project shelf root> --db-root <extracted PKDB volumes root> --pkdb-core <mounted PKDB core root> --out-dir <new handoff directory>
```

`--ledger` is omitted for the first stage only. Conflicting item edits require `--replace-item <item_id>` when staging. The prepare output is a fresh directory containing `DESIGN_TAG_LEDGER.json`, `HANDOFF.json`, and (only when needed) the executable `PKDB_COMMIT_REQUEST.json`. MT00 v014 receives the last file directly as its **existing** PKDB commit input. The matching result, successful post-audit, and updated DB Volume incorporation must be verified before declaring the transfer complete. No guarantee of automatic cross-chat persistence without handing off the ledger artifact.

## v0414 change boundary (transfer-time assembly, no per-turn staging requirement)

- DS90 decides item IDs / tags / SOURCE links as part of upstream design. CARD/PACK consume the same tags; they are not a second registration source.
- While working in a chat, the design state and its emitted `tagLinkQueue` belong to the active design work. This runtime does **not** assert a persistent host-wide memory or autonomous capture of every chat turn.
- At an explicitly requested mount transfer, DS90 supplies the set of relevant already-produced design-result envelopes (or queued objects) using repeated `--queue` arguments to `prepare`; `--expected-item-ids` may assert completeness against a separately compiled design inventory. No per-turn ledger write is required.
- Transfer-time consolidation is temporary, not a second semantic source. The handoff artifact and COMMIT request are created then. Existing MT00/Nul performs only existing final COMMIT / packaging.
- When superseding an existing PKDB SOURCE record, preserve its `provenance_refs`, `source_refs`, `scope`, `preservation`, `status`, and non-updated payload metadata. Never silently blank these fields.
- A missing design output, ambiguous tag correction, or unproven transfer coverage remains STOP. Passing a sample test does not prove automatic capture of all conversational design decisions.

## v0415 design-pack intake boundary (2026-11-22)

An ordinary design ZIP may contain an authoritative design-stage tag register,
individual story cards, and an SHA-256 MANIFEST without a DS90 JSON queue.
Do not manufacture a PASS envelope or handoff input from such a candidate.

`src/tools/ds90_design_pack_intake.py` (on demand, NOT always-read) verifies
the source ZIP entry paths, duplicate names, exact SHA/byte MANIFEST coverage,
register item coverage, unique design IDs/tags and card tag *inheritance*.
The register is the only tag authority; the card surface is compared, never mined
for new DB tags. Unsupported card formatting, absent manifest, ambiguous item
IDs or changed bytes are STOP, not speculative repair.

Outputs: `DESIGN_PACK_INTAKE.json` + `README.md` in a fresh directory.
`PASS_INTAKE_ONLY` means the *intake* verified, **not** a design approval,
SOURCE authority, transfer READY, PKDB registration or COMMIT.
No `tagLinkQueue` or commit request is emitted from an unapproved PACK.

With present-day source PACKs, SOURCE locator/role and approval evidence are
not provided. These remain unresolved. Later authorized DS90 design-result
queues and the existing v0414 handoff tool are the transfer path; v0415
does not alter PKDB CORE, MT00, 000_C, or any project shelf.

Host command (called by DS90 inside its workspace, not a user manual step):

```text
python3 src/tools/ds90_design_pack_intake.py --archive <candidate design ZIP> --out-dir <fresh evidence directory>
```

The current importer supports the explicit 99_MANIFEST/04_DESIGN_TAG_REGISTER
register format and cards with unique backtick-delimited tags under a `##` tag
heading. Other design formats are not silently treated as compatible.

## v0416 explicit SOURCE-binding gate (2026-11-22)

- `ds90_source_binding_gate.py request` reopens the original ZIP and emits an unresolved binding request. No default user approval, locator, SOURCE role, SOURCE object, or tags are constructed. A request is HOLD, not a `tagLinkQueue`.
- `bridge` reopens and verifies the source ZIP again and requires an **external explicit** adoption receipt and per-item SOURCE member/path/sha/role/kind/aliases; the host must separately attest that the receipt really reflects user approval. The script cannot cryptographically authenticate a user message. The output is a v0414-compatible design-result queue only after this host gate.
- Source bytes must match exactly between a registered member in the verified ZIP and the materialized current shelf file. Only the item's own story card or the shared design register is an accepted member in v0416. Additional source formats require a separately tested adapter. A missing path, role, hash, approval, ambiguous item map or corrupt file => STOP before output.
- `--test-only` emits audit-only evidence with **no queue file** (not even a test queue). Synthetic fixtures can prove the technical route but are not adoption, actual transfer or a COMMIT.
- A verified SOURCE binding remains `NOT_COMMITTED` / `UNCOMMITTED` until v0414 `prepare` and independent authorized MT00 COMMIT with audit. v0416 does not modify the input ZIP, semantic shelves, PKDB, 000_C, MT00, SP00, PW90 or TS90.
- The v0414 handoff still needs current PKDB CORE, DB volume and unambiguous complete inventory. Missing dependencies are not silently replaced.

Host-side commands (on demand):

```text
python3 src/tools/ds90_source_binding_gate.py request --archive <candidate.zip> --out-dir <fresh-request>
python3 src/tools/ds90_source_binding_gate.py bridge --archive <verified candidate.zip> --decisions <explicit binding decisions.json> --shelf-root <materialized final shelf> --host-verified-approval --out-dir <fresh output>
```

**Authority warning:** the `--host-verified-approval` switch must be set only if the host verified the user's real adoption/transfer instruction, not from a candidate PACK's self-assertion. This local verifier cannot establish that independently.

## v0417 design-stage multi-axis tags / PKDB usefulness

- Before CARD/PACK, DS90 produces deliberately selected `search_terms[]` from verified design evidence, not from downstream prose inference. Use multiple **orthogonal axes** where meaningful: item/work, persons and roles, location/time, objects, action/decision, relations, uncertainty, prohibitions/authority, outcome, publication boundaries. Label prospective events and UNKNOWN explicitly; do not describe them as confirmed past events.
- `04_DESIGN_TAG_REGISTER.csv` is the sole search term authority. Cards and DB bridge inherit all terms in order; no downstream re-enrichment or silent deletion.
- For ordinary candidate design ZIPs, an optional `04_DESIGN_TAG_FACETS.json` provides a facet/audit ledger of manually selected additional tags with verbatim proof snippets and source paths. When present, `ds90_design_pack_intake.py` validates facet mapping, source location, evidence snippet presence, register equality and card equality. Direct quote presence is a **mechanical** fact, not a semantic/canon validation.
- The design evaluator should test **AND intersection** for multiple search terms (via DS90/K01), and **reverse tag -> sources**, with both intended positives and meaningful negative queries. Tags should be helpful across multiple SOURCE records and distinguish individual ones; density alone is not a PASS metric.
- PKDB v009 supports `search_terms[]` and one `SEARCH_TERM` per query; multi-term AND is DS90's multi-clause intersection, not a new DB query-schema field. PKDB capacity 5000 refers to record count per volume, not number of tags.
- Never mutate `000_C`, PKDB volumes, existing project shelves or user adoption/commit state as a side effect of tag design or facet verification.

Host-side read-only check: `python3 src/tools/ds90_design_pack_intake.py --archive <candidate.zip> --out-dir <new directory>`.

## v0418 independent design knowledge / hidden-to-card tags

- `src/tools/ds90_design_knowledge.py`: verifies optional 06_DESIGN_KNOWLEDGE_INDEX with explicit layer coverage, provenanced independent source nodes and no invented geography/characters. No card dependency; when present cards may use subset of episode register without losing full design knowledge. Legacy designs without the index retain prior exact-card check.
- `src/tools/ds90_knowledge_binding_gate.py`: request creates HOLD for unresolved per-node SOURCE role/locator; bridge requires external user approval and actual SHA-matched unique SOURCE per knowledge node. No COMMIT and no queue file in test mode.
- This design index is independent of the episode CSV `04_DESIGN_TAG_REGISTER.csv` and complementary to it; a world or character does not have to appear in any card to have searchable candidate design terms.
- `assets/runtime_control/DS90_V0418_DESIGN_KNOWLEDGE_INDEX_LOCK.md` is the v0418 operative rule and prevails over v0417 card-full-tag wording.
- Real semantic tagging is a design responsibility, not mechanically auto-invented content. `NOT_ESTABLISHED` only reports missing evidence.

```text
python3 src/tools/ds90_design_pack_intake.py --archive <design.zip> --out-dir <fresh>
python3 src/tools/ds90_knowledge_binding_gate.py request --archive <design.zip> --out-dir <fresh>
python3 src/tools/ds90_knowledge_binding_gate.py bridge --archive <design.zip> --decisions <user-approved.json> --shelf-root <current shelf> --test-only --out-dir <fresh>
```

## v0419 design-time state + episode usage retrieval (candidate)

- `07_DESIGN_USAGE_INDEX.json` is optional; when present it explicitly separates design-node state (CANDIDATE/HOLD) from per-episode usage (PLANNED/HOLD) and relation (APPEARS/ABSENT/...). It cannot promote candidate data to CONFIRMED or claim realized events.
- Every source entity and every episode-use edge has its own independently hashed `07_DESIGN_USAGE_RECORDS/` source artifact. This prevents false positive AND queries across unrelated episodes.
- `src/tools/ds90_design_usage_query.py` is a **read-only pre-DB candidate preview**, not a second PKDB implementation. Once real SOURCE objects are approved and registered, the existing PKDB CORE v012 is authoritative.
- The old v0418 knowledge binding gate rejects packs with a v0419 usage index. `ds90_usage_binding_gate.py` handles full per-use coverage and requires explicit external approval plus SHA-verified SOURCE locations. Test-only never writes a queue file.
- For candidate packs with a knowledge index, cards may omit their own tag section; the upstream register and independent design index remain the authorities. Pre-v0418 legacy packs retain strict card matching.
- **No dynamic C state:** registered counts, episode use, design statuses and progress stay in the project/PKDB design data; never hardcode them as required 000_C boot facts. This runtime does not rewrite 000_C, CORE, DB volumes or user canon.

```sh
python3 src/tools/ds90_design_pack_intake.py --archive design_v005.zip --out-dir new_intake_dir
python3 src/tools/ds90_design_usage_query.py --archive design_v005.zip --tags '人物:人物X' '使用関係:ABSENT' '話:EP-C'
python3 src/tools/ds90_usage_binding_gate.py request --archive design_v005.zip --out-dir new_binding_request_dir
```

See `assets/runtime_control/DS90_V0419_DESIGN_USAGE_RETRIEVAL_LOCK.md`.

## v0420 PROJECT_SEARCH integrated K0 sequence (candidate)

`PROJECT_SEARCH` is the sole normal user-facing read/index workflow. Its existing `AUTO`,
`LIST_TAGS`, `FIND_TAGS`, and preset behaviors are unchanged. `search.workflow` is
`CANDIDATES` (default), `VERIFY_SOURCES`, or `PREPARE_INPUT`. The latter two first
use the same unified v003 gateway, then transparently invoke existing K01 for an
explicit exact tagged/record-ID lookup, K04 for exact current SOURCE bytes, or K02
only when `search.allowMaterializeFallback=true` and the K01 source has no current
shelf pointer. K03 prepares an evidence-bound uncommitted proposal only when
`PREPARE_INPUT` and `pkdbInputCandidates` are explicitly provided. No COMMIT.

Verify/propose requires `externalContext.present=true`, exactly one of `search.tags[]`,
`search.record_id`, or `search.logical_id`. Free-text hits, preset-only selections,
and locator-only search may find candidates but never silently become proof. The
unified-index and K01 snapshot/IDs/SOURCE SHA are checked; scope defaults to 25
SOURCES (maximum explicit 100). No need to make separate K0 calls as a user.
Original K01-K04 implementations remain internal and compatible with existing
non-search operations, not newly copied into C or CORE. `000_C` remains untouched.

## 受領先優先
チェッカーは受領先から抽出した納品前検査。受領先の実契約が正。チェッカーなしでも設計・梱包・納品を妨げず、検査結果を実受領と混同しない。
