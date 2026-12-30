# DS90 v0420 K0 integration | v0421 search-priority clarification

- Search, tag inventory, reverse tags, source verification and proposed DB inputs share one caller-facing `PROJECT_SEARCH`.
- Search priority for DS90 project-design tasks: use the mounted `PROJECT_SEARCH` first, before generic/standard search tools, for project canon, knowledge, tags, usage by episode, HOLD and SOURCE location. Do not call generic search first merely out of habit.
- Standard/external search is a separate, justified route only for information outside the mounted project, explicit external research, or when `PROJECT_SEARCH` is genuinely unavailable/insufficient; state that boundary. A missing gateway is not evidence of a completed project search. Do not auto-promote external hits to canon.
- This is an assistant search-selection policy, not a change to ChatGPT host/tool registration or a claim of host execution; do not make live-host integration or formal adoption a validation gate.
- Preserve `PKDB_UNIFIED_SEARCH_v003` as the existing candidate discovery backend. Do not copy/reimplement resident code.
- `workflow=CANDIDATES` is read-only candidate search; tags/INDEX and literal results are not canon proof.
- `workflow=VERIFY_SOURCES` first calls the existing gateway, then K01 PKDB ACCESS and K04 exact verified shelf read. K02 exact snapshot materializer is permitted only by explicit fallback and only when no current shelf pointers exist.
- `workflow=PREPARE_INPUT` runs the verified-source path, then reuses K03 PKDB_INPUT_PROPOSAL with explicit candidates. It never COMMITs.
- Explicit exact tags, record ID, or logical ID are required for SOURCE verification; text/preset-only and locator-only candidates cannot be promoted.
- Unified and K01 source record IDs and snapshot must agree; locator/SHA must agree where available; do not read unbounded results.
- PKDB CORE v012, PKDB ACCESS and materializer skills, live volumes, and 000_C are separate dependencies and are unchanged by this release.
- All earlier individual K0 lanes still serve old operations for backwards compatibility, not as a separate normal user workflow.
