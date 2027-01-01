# 構成工房 Runtime

**Formal release:** `KC90_RUNTIME_v001`  
**Short ID:** `KC90`  
**Runtime ID:** `KOUSEI_KOUBOU`  
**Status:** `FORMAL_RELEASE`

This ZIP contains the portable Runtime only. It does not contain the KOUSEI Project shelves, Project state, or `PROJECT_EXTERNAL_KEYS.json`.

## Role

構成工房 Runtime supports Runtime manufacturing, revision, maintenance, structural inspection, candidate staging, verification, and audit. It supplies reusable engineering methods and validation tools. The Model remains responsible for case-specific reasoning, requirements interpretation, implementation choices, and semantic review. Project-specific intent, canon, authority, current state, and history remain in the owning Project Mount.

## Start and test

Read `START_HERE.md` first. The Runtime uses only the Python standard library.

```bash
python3 -m unittest discover -s tests -v
python3 runtime/kousei.py --help
python3 runtime/kousei.py forge --spec examples/forge_runtime_spec_example.json --dest /new/output
python3 runtime/kousei.py verify --target /new/output/example.zip
```

The formal release regression suite contains 227 tests. The exact command result and package evidence are included under `evidence/v001_formal_release/`.

## Project connection

A Project is optional for ZERO_START. For the KOUSEI Project, the separate `000_KC.zip` control and its required shelves are read through:

```bash
python3 runtime/project_link.py --runtime . --mount-dir /PATH/TO/KOUSEI_SHELVES --control 000_KC.zip
```

This is a structural preflight, not physical access control, a user-approval authenticator, a Project UI installation check, or proof of domain correctness. The KOUSEI Runtime ID remains `KOUSEI_KOUBOU` because the existing `000_KC` interface requires it. `KC90` is the formal release identifier and filename prefix, not a replacement for that runtime ID.

## Included capabilities

- Non-destructive Project/Runtime inspection, audit, planning, candidate staging, forge, verify, and robustness checks.
- Provenance-bound plan-to-stage revalidation.
- Model / Runtime / Mount responsibility boundary.
- 50-rally lifecycle and KC-local exact-50 NUL/MT00 conditional trigger.
- KOUSEI-local Paper working-state/rally proposal adapter.
- Optional Dropbox, Paper, Notion, and Slack Host-request preparation through a standard-library-only sidecar.
- Non-blocking optional-service failure: the normal Runtime remains available when keys, services, or Host capabilities are absent or unavailable.

## External-resource boundary

The active route is `runtime/optional_resource_bridge.py`, invoked lazily through the KOUSEI-local `runtime/kc_resource_entry.py`. `runtime/kousei_external_resources.py` is retained as a compatibility-only legacy module for regression coverage; the active Runtime path does not import it. The Runtime does not import provider SDKs, hold credentials, call connectors, or perform external writes. The Host performs the actual connector action. A prepared request is not a completed read or write.

The Project-owned `PROJECT_EXTERNAL_KEYS.json` remains outside this ZIP. Each Project must provide its own keys and locators. No KOUSEI locator is copied into the portable bridge. The separate portable migration kit is `TMP_OPTIONAL_RESOURCE_BRIDGE_PORTABLE_KIT_v002_NOTION_ENABLED.zip`; this Runtime release does not install it into other Runtime children.

### Notion

Supported request operations are `SEARCH`, `FETCH`, read-only `QUERY`, root-child `CREATE_PAGE`, and ancestry-checked targeted `UPDATE_PAGE`. Search is pinned to the configured Project root. Descendant reads and updates, and data-source/view queries, require Host-side ancestry verification. Create/update requests require Host-verified explicit user approval. Full-page replacement, delete, archive, and permission-sharing operations are not exposed by the bridge.

## Safety and limitations

- `forge` creates a structural Runtime skeleton; it does not invent or implement a domain Runtime.
- Mechanical audit can verify package structure and detect an intentionally tampered member. It is not an independent semantic certification.
- Host approval checks are Host responsibilities, not cryptographic identity proof.
- The Runtime cannot read ChatGPT's hidden context budget or automatically move chats. Rally counting and transfer remain evidence-bound.
- Notion create/update operations are request-preparation tested; no Notion page was created or modified during this release.
- Live read access to Dropbox, Paper, Notion, and Slack was exercised. External writes were not performed.
- This release package has not been installed as a Project attachment. Updating any Project mount/control pointer is a separate operation.

Historical beta release notes and evidence are retained as lineage. They are not the active release identity.
