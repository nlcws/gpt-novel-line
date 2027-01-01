# DS90 v0427 | PROJECT_SEARCH read-only design-stage bridge

STATUS: CANDIDATE; follows user rule ONE public retrieval entrance.

- `PROJECT_SEARCH` remains the only caller-facing project search interface. There is **no STAGE_SEARCH operation or new K tool**.
- When the current design-session controller has already provided a `designLiveState` snapshot and `externalContext.projectKey` matching its project, the existing `PROJECT_SEARCH` result contains a separate `designStage` candidate section. No individual tag-search operation is exposed.
- The existing PKDB unified gateway still supplies the normal DB search result. The stage section is separate and never merged into the DB `sections`, canonical SOURCE evidence, or registered record list.
- Validate the staged content's source-text SHA and quoted facets, derived tags, project identity, schema, candidate-only state and bounded size. Reject tampering, conflicting project keys and unauthorized canon/COMMIT flags before asking the host to search.
- The same tag-AND, free text, per-item lookup, tag inventory and tag discovery requests apply to the candidate stage. Retired items are invisible in active candidate searches; changed tags are no longer active.
- An optional bound `externalContext.designStageRevision` proves only revision equality to the supplied project context. Without it, mark latestness unverified. Local stage evidence never proves external SOURCE or PKDB currency.
- Missing stage input does not create a phantom stage or claim a hidden live hook. In chat without a mounted stage snapshot, only real PKDB search is available. The host has not been modified.
- `VERIFY_SOURCES` and `PREPARE_INPUT` continue using only exact, authorized PKDB evidence; staged candidates cannot silently become PKDB inputs. COMMIT is never executed.
- The stage bridge is read-only. Automatic host hooks, continuous storage, and authoritative PKDB synchronization remain future work, not verified behavior.
- Do not add project-specific defaults, fixed tag vocabulary, current DB counts or control-shelf snapshots to Runtime.
