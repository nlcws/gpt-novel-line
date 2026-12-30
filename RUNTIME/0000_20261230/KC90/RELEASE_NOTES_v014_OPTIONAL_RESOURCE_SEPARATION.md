# KOUSEI Runtime βv014｜Portable Optional Resource Separation

STATUS: EXECUTABLE_CANDIDATE / NOT_ADOPTED / NOT_INSTALLED
BASE: βv013 Dropbox/Slack bridge candidate
SCOPE: KOUSEI adapter plus portable sidecar module

## Changes
- Added `runtime/optional_resource_bridge.py`, a standard-library-only, Project/runtime-identity-parameterized sidecar.
- Routed KOUSEI's KC-local external request entry through the portable sidecar.
- Kept KOUSEI-specific Paper RAM state transitions in `runtime/paper_external_ram.py`.
- Added explicit Host capability availability input. Missing capabilities degrade to `OPTIONAL_RESOURCE_UNAVAILABLE`.
- Added generic `prepare_from_mount` and safe Host-failure normalization.
- Added migration guide, all-disabled Project key template, and failure policy.
- Did not add provider SDKs, credentials, network calls, automatic synchronization, or global key storage.

## Separation guarantees tested
- The normal `runtime/kousei.py` core does not import the optional bridge or KC external entry.
- The optional bridge uses only Python standard library imports.
- Missing/invalid/ambiguous/wrong-Project keys, disabled services, and unavailable Host capabilities remain non-blocking.
- Project ID and Runtime ID are supplied by the caller, not trusted from the key file.
- Dropbox path confinement and Slack channel pinning remain enforced.
- Every write remains Host-approval-gated.
- Unknown write outcome requires re-read before retry.
- KOUSEI Paper RAM/counter logic remains outside the portable kit.

## Not claimed
- No Dropbox/Paper/Notion/Slack connector is invoked by the Python module.
- No provider connection is certified by a prepared request.
- No other child Runtime has been migrated by this package.
- No Runtime adoption, Project mount replacement, PKDB COMMIT, or Paper write is performed by this release.
