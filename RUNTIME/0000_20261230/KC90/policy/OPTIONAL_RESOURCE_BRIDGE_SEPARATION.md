# Optional External Resource Bridge｜完全分離契約 v001

STATUS: INCLUDED_IN_KC90_RUNTIME_v001 / PORTABLE_KIT_v002 / OTHER_RUNTIME_ADOPTION_SEPARATE

## 1. Boundary

Three independent layers:

1. Runtime Core: the child's ordinary work. It must not import, require, initialize, or wait for the external-resource bridge.
2. Optional Resource Bridge: a pure request-preparation sidecar using only the language standard library. It does not contain provider SDKs, network calls, credentials, Project canon, or shared state.
3. Project External Keys: one Project-owned `PROJECT_EXTERNAL_KEYS.json` at that Project's root. It contains only explicit service enablement and locators. Each Project owns its own file.

The bridge is imported lazily and called only when the owning child explicitly needs an external operation. It is not a boot hook, background service, or global synchronization layer.

## 2. Non-blocking failure contract

Every optional-resource failure must preserve normal Runtime availability:

| Condition | Bridge result | Normal Runtime |
|---|---|---|
| Key file absent | OPTIONAL_RESOURCE_NOT_CONFIGURED | Continue |
| First boot, no key | ASK_ONCE_IF_PROJECT_FIRST_BOOT | Continue; ask only if setup is actually desired |
| Invalid JSON/schema | OPTIONAL_RESOURCE_CONFIG_REJECTED | Continue |
| Multiple/ambiguous key files | OPTIONAL_RESOURCE_CONFIG_AMBIGUOUS | Continue |
| Project ID mismatch | OPTIONAL_RESOURCE_CONFIG_REJECTED | Continue |
| Service disabled | OPTIONAL_RESOURCE_DISABLED | Continue |
| Host capability unavailable | OPTIONAL_RESOURCE_UNAVAILABLE | Continue |
| Connector failure/timeout | OPTIONAL_RESOURCE_UNAVAILABLE | Continue |
| Write outcome unknown | OPTIONAL_RESOURCE_UNAVAILABLE + UNKNOWN | Continue; re-read before retry |

The bridge never converts optional failure into Runtime boot failure. A separate Project authority/gate may still stop a Project task for its own reasons; that is not an external-resource failure and must not be bypassed.

Fallback is always the child's normal local path: Project Mount, current local files, and ordinary Runtime behavior. No silent fake success, no empty-data substitution presented as a successful read, and no automatic retry of an unknown write.

## 3. Identity and key ownership

- The caller supplies `expected_project_id` and `runtime_id` from the active Project's own identity/control material.
- The bridge compares the key file's `project_id` against that caller-supplied value.
- The key file cannot establish its own authority.
- Dropbox locators are keyed by Runtime ID, allowing a Project to configure distinct Runtime folders without sharing credentials.
- All four service rows are explicit. Disabled rows have `enabled:false` and null/empty locator fields.
- No key file is shared across Projects. Never copy KOUSEI's actual locators into another child.

## 4. Provider boundary

The bridge only prepares a Host action request. The Host owns authentication and invokes the connected provider. The bridge does not import Dropbox, Paper, Notion, or Slack SDKs.

A generated request is not proof that:
- the account is connected;
- the Host capability is available;
- the remote object exists;
- the operation succeeded.

A read is successful only after the Host returns actual content. A write is successful only after the Host reports success and the caller re-reads/verifies the target.

## 5. Write safety

All mutations set:
- `runtimeWriteAuthorized:false`
- `hostMustVerifyExplicitUserApproval:true`
- `actualHostActionPerformed:false`

Slack SEND additionally requires caller review attestation; that is not proof of approval. Dropbox upload requires an explicitly selected source file and an existing destination parent. Paper update requires the exact configured document and revision. Notion CREATE_PAGE is pinned to the configured Project root; UPDATE_PAGE requires Host-side ancestry verification and uses targeted update/insert/property commands only. Full-page replacement and deletion-capable operations are excluded. Notion writes remain Host-approval-gated.

## 6. Project-specific features stay outside

The portable bridge does not define:
- Paper RAM schemas, rally counters, thread lifecycle, PREVIOUS/CURRENT/NEXT;
- Project-specific Notion content policies beyond the configured root locator and Host-verified ancestry boundary;
- a child's role contract, Project gate, canon, permissions, DB, or adoption state;
- global key initialization, shared host filesystem, cross-thread locks, or automatic synchronization.

KOUSEI's `paper_external_ram.py`, `kc_resource_entry.py`, NUL/MT00 lane, KOUSEI Paper counter, and its Notion root locator remain Project-specific. The generic bridge supports Notion search, fetch, read-only data-source queries, root-child page creation, and ancestry-checked targeted updates.

## 7. Migration rule

Each child gets a thin adapter that:
1. lazily imports the portable bridge only when an external action is explicitly requested;
2. supplies its own Project ID and Runtime ID from its own mount/control;
3. reads only its own root `PROJECT_EXTERNAL_KEYS.json`;
4. maps the requested operation to an advertised Host capability;
5. treats disabled/unavailable/failure as local fallback;
6. keeps its own Project gates and authority unchanged.

Do not edit the Runtime Core to require this bridge. Do not install all providers by default. Enable only services that the Project explicitly configures and the Host actually supports.
