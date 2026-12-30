# DS90 Operational Status Separation Lock v001

## Purpose
Keep administrative Project status separate from Runtime execution state.

## Fixed rule
`CONNECTED` is an operational/administrative status only. It is not a Runtime state, boot state, execution prerequisite, execution gate, or stop reason. The Runtime must not read, derive, or accept `CONNECTED` as a control input.

If the Runtime's own boot checks pass, the boot state is `BOOT_READY` regardless of whether an administrative system labels the Project CONNECTED, disconnected, pending, or unknown.

## Actual project context is a different concept
A source/search operation may require actual verified Project mount evidence. That evidence is supplied to the specific operation and checked against the current Project ID, G gate, C dispatch, mounted shelf bytes, hashes, PKDB snapshot, and scope manifest as applicable. It is not inferred from `CONNECTED` and does not change the Runtime boot state.

If operation-specific evidence is missing or conflicts, classify only that operation as `PROJECT_STOP`. A Runtime integrity/always-read failure is `FACTORY_STOP`. Neither condition is represented as `BOOT_CONNECTED`.

## Terminal state model
- `BOOT_READY`: Runtime boot checks passed.
- `PROJECT_STOP`: required Project-specific evidence or operation conditions are missing/conflicting.
- `FACTORY_STOP`: Runtime package, integrity, or mandatory Runtime-read conditions failed.

No `BOOT_CONNECTED` state exists.
