# KOUSEI Runtime βv015｜Notion Host Integration

STATUS: EXECUTABLE_CANDIDATE / NOT_ADOPTED
BASE: βv014 Optional Resource Separation
SCOPE: Project-root-scoped Notion operations in the optional bridge

## Project Notion root verified
- Page: 構成工房｜表現知識棚
- Page ID: `[PROJECT-OWNED NOTION ROOT ID REDACTED]`
- Purpose read from the live page: reusable expression knowledge for writing, dialogue, gestures, clothing, composition, texture, staging and editing.
- Authority boundary read from the live page: Project Mount remains the source of truth for design canon, fixed constraints and permissions; Notion is not the design canon; PKDB remains the tag index/search layer.
- Existing Project-root `PROJECT_EXTERNAL_KEYS.json` was read and had Notion disabled with `page_id:null`. A separate enabled replacement candidate is supplied; the existing file was not overwritten.

## Implemented operations
- `SEARCH` → `notion.search`, with `page_url` forcibly pinned to the configured Project root.
- `FETCH` → `notion.fetch`; descendant targets require Host-side ancestor verification.
- `QUERY` → `notion.query_data_sources`, read-only; Host verifies data-source/view ancestry.
- `CREATE_PAGE` → `notion.create_pages`, parent forcibly set to configured Project root.
- `UPDATE_PAGE` → `notion.update_page`, only targeted `update_content`, `insert_content`, or `update_properties`; Host verifies ancestry and explicit approval.
- `replace_content`, delete/archive, permission sharing, and other destructive operations are not exposed.

## Safety / isolation
- Notion remains optional; disabled/missing/unavailable means ordinary Runtime continues.
- No Notion SDK, network client, credentials, or global state is added.
- Every Notion write remains Host-approval-gated.
- Prepared requests are not completed actions; Host response and read-back are required.
- No Notion page was created or changed during this implementation.

## Validation
- Actual Notion workspace identity obtained.
- Actual KOUSEI expression-knowledge root page fetched and read.
- Search scoped to that page returned the root page; no child page was returned for the probe query.
- Actual Notion `query_data_sources` tool reports `available_with_limit`; use within its current plan limit.
- Runtime regression and portable-kit test results are in the accompanying audit.

## Project key replacement
- Candidate file: `TMP_PROJECT_EXTERNAL_KEYS_KOUSEI_NOTION_ENABLED_v001.json`
- Set only the Notion row to enabled with the verified KOUSEI page ID; other service rows are copied unchanged from the current Project key file.
- Replace the existing Project-root `PROJECT_EXTERNAL_KEYS.json` only after user review/placement.
