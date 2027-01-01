# Portable Optional Resource Bridge｜移植手順

## Copy only these pieces

- `runtime/optional_resource_bridge.py`
- `portable/PROJECT_EXTERNAL_KEYS.template.json`
- this guide and `FAILURE_POLICY.md` (documentation)

Do **not** copy:
- `runtime/kc_resource_entry.py`
- `runtime/paper_external_ram.py`
- KOUSEI's Project keys or locators
- KC/NUL/MT00, Paper counter, Project gate, or KOUSEI state

## Project key file

Create a new `PROJECT_EXTERNAL_KEYS.json` in the target Project root. Set its exact Project ID. Keep services disabled until the Project deliberately configures them. For Dropbox, the locator is keyed by the exact Runtime ID.

The template is all-disabled. A Project with no external service can keep it that way or omit the file entirely. To enable Notion, set `enabled:true` and put that Project's own Notion root page ID in `page_id`. Do not reuse another Project's page ID.

## Thin adapter example

```python
from pathlib import Path

def optional_resource_request(mount_dir, project_id, runtime_id,
                              service, operation, payload=None,
                              host_capabilities=None):
    # This function is called only for an explicit external-resource task.
    try:
        from optional_resource_bridge import prepare_from_mount
    except Exception:
        return {
            "decision": "OPTIONAL_RESOURCE_UNAVAILABLE",
            "runtimeBootAllowed": True,
            "fallback": "CONTINUE_WITH_PROJECT_MOUNT_AND_LOCAL_RUNTIME",
            "actualHostActionPerformed": False,
        }

    return prepare_from_mount(
        mount_dir=mount_dir,
        expected_project_id=project_id,
        runtime_id=runtime_id,
        service=service,
        operation=operation,
        payload=payload or {},
        available_host_capabilities=host_capabilities,
    )
```

Do not put the import at Runtime Core module scope. Lazy import is intentional. If the sidecar file is absent, ordinary work continues.

## Host invocation

The result may be:
- `OPTIONAL_RESOURCE_NOT_CONFIGURED`
- `OPTIONAL_RESOURCE_CONFIG_REJECTED`
- `OPTIONAL_RESOURCE_DISABLED`
- `OPTIONAL_RESOURCE_UNAVAILABLE`
- `HOST_CONNECTOR_ACTION_REQUIRED`

Only the last state prepares a request for a Host capability. The Host still must execute it. `connectionVerified:false` is intentional until actual content/action is returned.

## Per-child acceptance tests

- Normal task works with no `PROJECT_EXTERNAL_KEYS.json`.
- Normal task works with invalid JSON in that file.
- Normal task works when all services are disabled.
- Wrong Project ID is rejected without blocking the task.
- Missing Host capability returns local fallback.
- No provider SDK/network import is required.
- Dropbox cannot leave the configured Runtime folder.
- Slack cannot override the configured channel.
- Notion search is pinned to the configured Project root.
- Notion descendant fetch, data-source query and page update require Host-side ancestry verification against that root.
- Notion page creation is pinned to the configured Project root.
- Notion full-page replacement and deletion-capable operations are rejected.
- Every write remains Host-approval-gated.
- Project gate, canon, DB and permissions are byte-for-byte / behaviorally unchanged.

A passing portable bridge test suite does not mean a child has been migrated. Each child requires its own thin adapter and local regression evidence.
