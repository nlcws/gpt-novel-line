# KC90 Runtime v001 | Formal Release Notes

STATUS: FORMAL_RELEASE  
FORMAL NAME: 構成工房 Runtime  
SHORT ID: KC90  
RUNTIME ID: KOUSEI_KOUBOU  
LINEAGE: KOUSEI Runtime βv015 Notion Host Integration candidate

## Release decision

The user explicitly authorized the Runtime's formal release on 2026-12-07. This release removes the beta status from the active Runtime identity and uses the formal release identifier `KC90_RUNTIME_v001`.

`KC90` is the formal release/file identifier. The internal `runtime_id` remains `KOUSEI_KOUBOU` because the existing KOUSEI `000_KC` control contract requires that exact value. The two identifiers are not interchangeable.

## Convergence work

- Updated the Runtime identity, README, start guide, core contract, self-repair/release contract, Model/Runtime/Mount boundary, robustness audit contract, rally lifecycle status, and optional-resource integration status.
- Removed the beta suffix from the Runtime CLI program name.
- Updated contract tests to assert the formal identity and unchanged internal Runtime ID.
- Corrected the mechanical audit classifier so a shipped Runtime package without a forge-only `CONFIG.json` is recognized as a Runtime package, not misreported as a missing forge implementation map. The result remains `UNVERIFIED` for independent semantic/domain/Host proof; it is not promoted to PASS.
- Replaced real Project connector locators in test fixtures with synthetic test locators.
- Removed Project-specific beta live-connector evidence bundles from the Runtime ZIP. Those observations belong with the owning Project, not in the portable Runtime package.
- Redacted Project-owned locators in retained historical release notes.
- Kept `PROJECT_EXTERNAL_KEYS.json` outside the Runtime ZIP.

## Verification

- Full regression suite: 227/227 PASS.
- Python compileall: PASS.
- Current package manifest and ZIP CRC: verified during packaging.
- Runtime Core does not import the optional-resource bridge or KC-local entrypoint.
- Optional bridge uses only Python standard-library imports.
- Project-specific test locators are synthetic; actual KOUSEI locators are not embedded in this Runtime ZIP.

## Scope retained

- Project authority gates remain intact.
- `000_KC` remains the KOUSEI-specific control shelf; no replacement with common `000_C`.
- NUL/MT00 and Paper RAM remain KOUSEI-local.
- Optional Dropbox/Paper/Notion/Slack integrations remain non-blocking and Host-action-only.
- No connector writes, Notion page creates/updates, PKDB commits, other Runtime migrations, or Project mount replacement were performed as part of this release.

## Verification boundary

The mechanical audit reproduces package structure and detects a deliberately tampered member. Its overall status remains `UNVERIFIED` for independent semantic/domain review and full Host E2E. This formal release is the user's explicit release decision with those limitations declared; it is not a claim of complete independent certification.
