export { buildProjectSearchAction, validateProjectSearchResult } from "./src/skills/projectSearch.js";
export { validateDesignTagBindings } from "./src/validation/pkdbTagBinding.js";
export { evaluateUserTurn, TURN_ROLE_POLICY } from "./src/runtime/turn-gate.js";
export { execute, createRuntimeSession, resumeRuntimeSession, advanceRuntimeSession } from "./src/engine.js";
export { route } from "./src/router.js";
export { READ_ORDER, MODULES, runModule } from "./src/runtime/program.js";
export { ASSET_REGISTRY, ASSET_POLICY } from "./src/assets.js";
export { DS90_START_GATE, validateKnowledgeBootstrap } from "./src/knowledgeBootstrap.js";
export {
  OPERATION_READS,
  OPTIONAL_REFERENCE_ROUTES,
  requiredReads,
  validateOperationReads
} from "./src/loading/manifest.js";
export { narrationBaseProfile, narrationBaseDeny } from "./src/profiles/narrationBase.js";
export {
  singleEpisodeProfileGate,
  validateRowAlignment
} from "./src/profiles/singleEpisodeProfileGate.js";

/*
DS90 v0445 LINE RESPONSIBILITY CANDIDATE INSTRUCTION

Common C boot: read assets/runtime_control/DS90_V0446_COMMON_C_GATE_LOCK.md first.
Operational status separation: read assets/runtime_control/DS90_OPERATIONAL_STATUS_SEPARATION_LOCK_v001.md. CONNECTED is administrative only; project mount evidence is checked per operation and never controls Runtime boot.

Mandatory first: assets/runtime_control/DS90_V0445_LINE_RESPONSIBILITY_LOCK.md and assets/runtime_control/NOVEL_LINE_HANDOFF_CONTRACT_v001.md. They govern current duties; v0417-v0435 indexing capabilities below are compatibility or explicit-review routes, NOT routine design steps.

Read this file first, then follow READ_ORDER and ALWAYS_READ.

Current law:
- v0301 shelf operation is restored as the project-operation baseline.
- v0309 host-adapter/integrity hardening remains active as execution infrastructure.
- 021_G / 022_B / 024_V / 028_H and other existing project shelves remain normal shelves.
- PKDB is the TAG / alias / shelf-pointer lookup backend, not project canon replacement.
- Runtime's purpose, total-work optimization, one-entrypoint rule, minimal first-pass tagging and post-mount knowledge maintenance are governed by `assets/runtime_control/DS90_RUNTIME_PHILOSOPHY_AND_OPERATIONAL_PRINCIPLES_v002.md` (mandatory read).
- For project/design evidence, consult `PROJECT_SEARCH` before standard/generic search; external search is only for explicitly external targets or verified gateway gaps, never a silent replacement. Full conditions are in the v0420 K0 integration lock (v0421 clarification).
- PROJECT_SEARCH is the public normal search/read/proposal entrypoint. Exact source verification is an opt-in `search.workflow` (VERIFY_SOURCES or PREPARE_INPUT).
- Inside PROJECT_SEARCH, existing PKDB unified v003 retrieves candidates; explicit exact tags or IDs bind K01; selected current SOURCES go to K04; verified candidate inputs go to K03 without COMMIT.
- K01/K02/K03/K04 remain internal skills and backwards-compatible subroutines, not separately required caller operations.
- K04 accepts only exact requested current-mount relative paths and verifies base64, SHA-256, byte length, transform=false, and UTF-8 for trusted text media types.
- K02 SOURCE_MATERIALIZE remains explicit fallback only. Do not silently fall back when current shelf pointer resolution fails.
- K03 PKDB input remains proposal-only; MT00 / Nul runs final transfer packaging and batch COMMIT, not design/tag decisions.
- In revisions with complete verified previous/current design PACKs and source ledgers, the existing PKDB handoff verifies revision evidence but retains old tags; no tag deletion, auto-commit or inferred approval.
- v0435: carry source review decisions, verified item bindings, and unreviewed queue within the existing workspace. Never treat journal receipts as independent source/canon proof or infer semantic completeness. See v0435 lock.
- v0434: when DS90 has judged source-audit omissions, use optional `source_review[]` on the same design result; Runtime binds exact source fragments and runs normal evidence checks. Review remains DS90's semantic decision, not a machine PASS. See v0434 lock.
- v0433: For a resolved and actually read current SOURCE, the existing live-update can compare the full original text to source-evidenced design items, report totally omitted source fragments separately from missing local tag evidence, and stop on false source binding. This is an internal optional audit, not semantic completeness, PKDB registration or host auto-execution. See v0433 lock.
- v0432: DS90 selects semantic tag axes/values from actually read design evidence; existing live-update can accept compact tag_proposals instead of redundant nested facets, and derives quotes only by exact literal match. Meaningful tagging remains DS90 judgment, not Python extraction; see v0432 lock.
- v0431: The existing design-output intake also returns grounded-text coverage warnings and explicit-label suggestions, for DS90 to resolve without a new user operation; audit is not proof of semantic completeness. See v0431 lock.
- v0430: DS90-authored source-grounded design output may be given to existing live-update --design-output to produce the workspace without separately authored event IDs/revisions; no host hook, free-text semantic completeness guarantee or PKDB mutation. See v0430 lock.
- v0429: existing live-update now emits DESIGN_WORKSPACE.json and can resume it using --workspace; no new search tool, host persistence or DB COMMIT. See v0429 lock.
- v0428: current project context may contain a verified designWorkspace snapshot. PROJECT_SEARCH binds it automatically without an explicit search-stage argument. No background persistence or DB mutation. See v0428 lock.
- v0427: optional verified project-bound designLiveState is returned under the existing PROJECT_SEARCH as a separate uncommitted section; no live host hook and no DB mutation. See v0427 lock.
- v0426: stage each design UPSERT/RETIRE as source-evidenced multiaxis tags inside existing handoff, without repeatedly rebuilding old/new PACKs; staged search index is NOT live PKDB, SOURCE materialization, host integration or canon adoption. See v0426 lock.
- v0425: once a design PACK is verified and SOURCE placement is explicitly established, the existing handoff can derive all required SOURCE-tag ledgers automatically from the PACK, without a second manually authored tag list. For deletion, verified prior PACK and DB baseline must match. See v0425 lock; this is not live sync or adoption.
- Upstream DS90 design tags remain authoritative; CARD may omit tags as permitted by the independent design-knowledge register. Source status/usage remains design-level evidence, not automatic canon promotion.
- R00 current-000_C proof must precede specialist invocation; dispatch metadata is not completion.
- RUNNER / TERMINAL_AUTHORITY / REPORT_POLICY remain separate.
- Do not claim file reads, npm/Python tests, CRC, manifest, or SHA results without execution evidence.
- Runtime and Update History are separate release artifacts from v0400 onward.
- A successful DS90 boot establishes the active DS90 role until the user explicitly changes role or a declared specialist handoff owns the task.
- Every user turn is evaluated by TURN_GATE before generic response behavior; UNKNOWN_OPERATION never authorizes falling back to ordinary ChatGPT behavior.
- persistenceAuthority describes write/persistence authority only; it does not describe conversational role continuity.
- NEW story design uses v0406 CONSTRUCTION_UNIT; slice larger coherent episodes, account for causal effects, and follow the design-only capacity heuristic; no hard scene count or downstream length target.
- Treat hidden world/character materials as active causal constraints, not 30% disposable unused materials.
- Old project cards remain usable unless explicitly opted into v0406 or marked designGeneration=NEW.

Specialist defaults:
- MOUNT_TRANSFER / chat crossing -> current 000_C / MT00.
- STORY_PACK_CUTOUT -> current 000_C / SP00.
- STORY_PACK_RECEIVER_CHECK -> optional extracted PW90 pre-delivery check; receiver contract is authoritative, not checker presence or result.
- MOUNT_ZIP_BOOTSTRAP -> current 000_C / MT00_BOOTSTRAP_EA.
- WRITING -> PW90 / 執筆さん.
- REVISION -> TS90 / 修正刃さま.

DS90 minimum internal MOUNT_TRANSFER/PACK_CUTOUT is exception-only and must not be reported as specialist-complete.
*/

// v0415 on-demand design-pack intake: verify the actual candidate ZIP and
// upstream tag register; never infer SOURCE links or call a candidate approved.

// v0416 on-demand SOURCE binding: request remains HOLD until explicit adoption,
// exact final-source bytes, role and host-verified authorization.

// v0420 integration: normal callers use PROJECT_SEARCH. Existing K01-K04 are internal lanes.

// v0441 optional Paper RAM: read assets/runtime_control/DS90_V0440_OPTIONAL_PAPER_RAM_LOCK.md at boot. Host uses read at boot (no mutation), resume_work at the start of continuing work, checkpoint_work at meaningful work checkpoints, and verify after actual writes. Reuse DESIGN_WORKSPACE and PROJECT_SEARCH; no mandatory core dependency, automatic Host hook or new user operation. New Paper only on explicit direction.

// v0442: on-demand external resources follow assets/runtime_control/DS90_V0442_OPTIONAL_RESOURCE_BRIDGE_LOCK.md. Dedicated RAM remains v0441 route; no core import.
