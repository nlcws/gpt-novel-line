# 構成工房 Runtime βv013｜Dropbox / Slack Host Bridge

STATUS: EXECUTABLE_CANDIDATE / NOT_ADOPTED / NOT_INSTALLED
BASE: βv012 Paper RAM integrated candidate
SCOPE: KOUSEI_PROJECT ONLY

## Changes
- Added Dropbox `UPLOAD` request mapped to `dropbox.upload_file`. Destination must be a file path beneath the configured `KOUSEI_KOUBOU` folder. Traversal, out-of-scope paths, and folder-root upload are rejected. The Host injects `source_file`; Runtime does not manufacture or embed file bytes.
- Tightened Dropbox `LIST_FOLDER` and `SEARCH` to the configured KOUSEI folder; `FETCH` maps to Host argument `id`; `METADATA` maps to `path_or_file_id`.
- Added Slack `DRAFT` mapped to `slack.send_message_draft`. It creates a draft only and is still approval-gated.
- Completed Slack `SEND` request validation: fixed configured channel ID, 5,000-character message cap, thread timestamp validation, and required `messageReviewed: true` caller attestation. Host approval remains mandatory.
- Slack `READ` is pinned to the configured channel; channel override is rejected.

## Live connector observations (2026-12-06)
- Dropbox: direct listing of `[PROJECT-OWNED DROPBOX LOCATOR REDACTED]` succeeded; 6 immediate entries; `has_more=false`. The listing did not contain the new βv012 candidate or `PROJECT_EXTERNAL_KEYS.json`.
- Slack: read of channel `[PROJECT-OWNED SLACK CHANNEL ID REDACTED]` succeeded; one visible message returned.
- No Dropbox upload, Slack draft, or Slack message send was performed.

## Verification
- Baseline βv012 tests before changes: 170/170 PASS.
- βv013 focused additions cover Dropbox path scope/traversal/upload request and Slack channel pinning/draft/send approval gates.
- Full βv013 test suite and package verification are recorded under `evidence/v013_dropbox_slack/`.

## Limits
- This package prepares Host connector requests; it does not call Dropbox or Slack itself.
- Dropbox upload requires a selected conversation file injected by the Host and an existing destination parent folder.
- Slack send requires a separately verified explicit user approval; `messageReviewed` is only caller attestation.
- Project mount replacement, key installation, Runtime adoption, PKDB COMMIT, and external writes are not performed.
- KC resident NUL/MT00 is unchanged; no common C dependency is added.
