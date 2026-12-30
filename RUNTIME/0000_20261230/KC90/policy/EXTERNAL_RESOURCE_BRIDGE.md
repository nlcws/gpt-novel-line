# KOUSEI Project External Resource Bridge v001

STATUS: INCLUDED_IN_KC90_RUNTIME_v001 / KOUSEI_PROJECT_ONLY_ADAPTER

## Authority and route

- The bridge is KOUSEI-only and starts after the existing `000_KC` plus required `021_KG`, `022_KB`, `024_KV`, and `028_KH` structural preflight.
- It does not require, embed, replace, or inherit authority from common `000_C`.
- KC's resident NUL/MT00 transfer lane remains unchanged.
- Project keys are external to the Runtime ZIP and must identify `KOUSEI_PROJECT`.
- Runtime prepares a host action request; the Host invokes the actual connector.

## Services

- Dropbox: Project-owned Runtime folder list/search/fetch/metadata and scoped file upload. Upload is restricted to a destination below the configured KOUSEI folder; traversal and other Project paths are rejected. The Host injects the selected conversation file as `source_file`.
- Paper: one shared Project memo for working state and handoff only.
- Notion: optional per Project. Each Project must designate its own root; the KOUSEI Project has now designated its expression-knowledge root and enabled its own key row. Descendant reads/updates and data-source/view queries still require Host-side ancestry verification.
- Slack: optional shared team channel pinned to the configured channel ID. `READ` reads only that channel; `DRAFT` creates an attached draft; `SEND` requires a caller review attestation and separate Host verification of explicit user approval. The Runtime cannot verify that the user actually reviewed the text.

## Paper RAM

- `皆の共有メモ` is the operational RAM document.
- `構成工房｜ラリーカウンター` is a test record only and is not the operational counter.
- PREVIOUS / CURRENT / NEXT and up to five recent history entries share one Paper state.
- The rally counter increments with a normal RAM update. The event ID is exactly `{thread_key}:RALLY:{next_count:04d}`.
- Duplicate event IDs do not increment. Unknown counts, inactive thread keys, mismatched Paper document IDs, invalid revisions, and wrong event IDs hold without proposing a write.
- A prepared next thread becomes current only when the caller supplies its exact thread key and attests that the first completed user-request/assistant-final-response pair has occurred. This is caller attestation, not a verified ChatGPT Host hook.
- `runtime/paper_external_ram.py` prepares the transition; `runtime/kc_resource_entry.py --service paper --operation RAM_UPDATE` wires it to the KC-local resource entry.
- The request includes the exact Paper document ID and base revision. It is a `paper.apply_markdown` proposal only; Host must verify explicit user approval before applying.
- After a successful write, re-read Paper and verify revision, thread key, count, event ID, work state and history. If the write outcome is unknown, re-read before any retry.
- Project Mount remains source of truth. Paper is optional working-state/handoff memory and cannot promote canon, authority, adoption or DB state.

## Freshness

- Exact same filename set and same SHA: `MATCH_AT_READ` only.
- Same filename set with changed SHA: `DIFFERENT`.
- Added, removed, or renamed shelf filenames: `SCOPE_MISMATCH`.
- Read failure or ambiguous input: `UNKNOWN`.
- Freshness is observational only and does not prove canon or authority.

## Initial key setup

- On a confirmed first boot with no key file, KOUSEI manager returns `ASK_ONCE_IF_PROJECT_FIRST_BOOT`.
- All four service choices must be explicit; disabled services have null locators. An existing, invalid, or ambiguous key file is never overwritten.
- Candidate generation is local only; the Host/user must mount it under the exact Project-root name `PROJECT_EXTERNAL_KEYS.json` and re-read it from the actual Project before it is treated as configured.
- KOUSEI uses serial first-run setup. No shared Host filesystem, session ID, or cross-thread atomic initializer has been verified, so no concurrency guarantee is claimed. Do not launch simultaneous initializers.


## Dropbox upload and Slack message actions (βv013)

- Dropbox `UPLOAD` maps to `dropbox.upload_file`. The payload contains only `destination_path`; the Host injects `source_file` from an explicitly selected ChatGPT conversation file. The Runtime validates the full destination path against the configured KOUSEI folder and rejects traversal, query/fragment characters, backslashes, empty path segments, and attempts to upload to the folder root. The parent directory must already exist.
- Dropbox `LIST_FOLDER`, `SEARCH`, `FETCH`, and `METADATA` use Host-tool argument names and enforce the same configured-folder boundary. A caller-supplied search/list path cannot escape the KOUSEI folder.
- Slack `DRAFT` maps to `slack.send_message_draft`; it is a private draft, not a channel post, but still counts as an external mutation requiring Host approval.
- Slack `SEND` maps to `slack.send_message`. It requires `messageReviewed: true` in the Runtime request as caller attestation. The Host must independently verify explicit user approval before sending. This attestation is not authentication or proof of user approval.
- The configured Slack channel ID is inserted by the Runtime; callers cannot override it. Message length is limited to 5,000 characters and thread timestamps are validated.
- None of these requests invoke a connector. A generated request is not a successful upload, draft, or send.


## βv014 separation note

Provider request preparation is now routed through `runtime/optional_resource_bridge.py`, a portable standard-library sidecar. The KOUSEI Project adapter supplies `KOUSEI_PROJECT` and `KOUSEI_KOUBOU` as caller-owned identity. KOUSEI-specific Paper RAM remains in `runtime/paper_external_ram.py` and is not part of the portable kit. See `policy/OPTIONAL_RESOURCE_BRIDGE_SEPARATION.md`.


## βv015 Notion Host operations

Notion is implemented as a Project-root-scoped optional Host service. The KOUSEI Project has designated its own expression-knowledge root and enabled the Notion row in its Project-root key file; the locator is not embedded in the Runtime. `SEARCH` is pinned to the configured root page. `FETCH` of descendant pages and `QUERY` of data sources/views require Host-side ancestry verification. `CREATE_PAGE` always uses the configured root as parent. `UPDATE_PAGE` permits only targeted content insertion/replacement or property updates and requires Host approval. Full-page replacement and destructive operations are not exposed. Project Mount remains authoritative; Notion stores expression knowledge and PKDB remains the tag/index layer.
