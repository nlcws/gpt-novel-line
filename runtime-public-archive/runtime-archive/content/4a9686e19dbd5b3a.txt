# DS90 v0428 | PROJECT_SEARCH current design workspace auto-binding

STATUS: CANDIDATE / INTERNAL CONTEXT BINDING / NO HOST-INSTALLED HOOK

1. **One public search interface:** The only search operation remains `PROJECT_SEARCH`. Do not expose a new user-facing STAGE or workspace search tool. K01–K04 are internal.
2. **Stop asking DS90 to copy a stage into every search request:** If the current verified project context provides `externalContext.designWorkspace`, `PROJECT_SEARCH` binds its `current_stage` automatically. The search request does not need a separate `designLiveState`. Legacy explicit stage input remains compatible when no workspace is supplied.
3. **Keep session truth distinct from host truth:** A supplied workspace envelope must include project key, stage revision, and SHA-256 of the canonical stage JSON. The runtime checks these and the full source/facet/tag integrity already required by v0427. The digest detects mismatches but is not a signature. The supplied snapshot is not proof of any later revision or globally latest host state.
4. **Fail closed:** Reject simultaneous workspace and explicit stage, foreign project, revised stage without revised digest, revision drift, malformed input, uncommitted-state violations and altered source evidence before requesting host search.
5. **Keep authority separated:** Resulting `designStage` remains `UNCOMMITTED_DESIGN_STAGE`, with `source_locator: null`, `canonical: false` and a separate `workspace_binding` identifying the supplied snapshot. Do not merge it into the actual PKDB search packet.
6. **No hidden persistence:** The host/session must supply its current workspace context. The runtime cannot discover a missing stage across turns, cannot claim permanent storage, cannot automatically commit to PKDB, and cannot enforce ChatGPT host tool routing on its own. Missing workspace and missing explicit stage produce no fabricated stage result.
7. **No reimplementation:** Existing CORE v012, unified search, K01–K04, v0426 stage update and v0427 integrity checks remain the underlying functions. This addition is a narrow automatic selection from an already available current workspace, not a second tag database.
8. **Test with real design data:** Verify stage transition/revisions in a supplied project workspace, false AND matches, old-tag removal, cross-project isolation, digest tampering and no fake host latestness; also retain current v0427 direct-stage compatibility.

Future: ChatGPT chat-to-chat automatic persistence and unattended PKDB synchronization require a real authorized host or project-context integration. Do not claim this narrow bridge achieves them.
