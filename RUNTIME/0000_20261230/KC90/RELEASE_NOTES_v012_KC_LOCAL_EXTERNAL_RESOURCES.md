# KOUSEI Runtime βv012 | KC-local external resources and Paper RAM integration

STATUS: EXECUTABLE_CANDIDATE / NOT_ADOPTED / NOT_INSTALLED
BASE: βv009 current mounted KOUSEI Runtime candidate

- Add a KOUSEI-only host-request bridge for Dropbox, Paper, Notion and Slack.
- Add first-boot-only external-key interview/candidate generation; existing or ambiguous keys are never overwritten. KOUSEI setup remains serial because no shared Host lock/session ID is verified.
- Keep the current `000_KC` control path and its resident NUL/MT00 lane.
- Do not require or replace with common `000_C`.
- Add Paper external-RAM state transition proposal with duplicate-event suppression, exact next-event ID validation, 50-rally limit handling, history cap 5, and read/update/re-read workflow.
- Wire Paper RAM proposal generation through `runtime/kc_resource_entry.py` using the exact Project-root `PROJECT_EXTERNAL_KEYS.json` and a fresh Host `paper_read_document` result.
- Prepared-next thread activation requires explicit caller attestation of its first completed request/response pair. The Runtime does not claim a Host event hook.
- Paper update proposals carry the exact document ID and base revision. The Host must verify explicit user approval, apply the proposal, then re-read and verify. Runtime performs no connector call or external write.
- The operational RAM document is `皆の共有メモ`. The separate `構成工房｜ラリーカウンター` Paper is a test record only.
- Add shelf freshness inspection and notification-draft preparation.
- All external writes remain Host approval-gated. No PKDB COMMIT, Project mount replacement, Dropbox upload or authority change is performed.
- Notion remains disabled in the KOUSEI key candidate until a dedicated Project root page is explicitly designated and child ancestry is verified.
- Slack remains optional and read-only in this candidate.
