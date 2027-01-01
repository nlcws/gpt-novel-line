# DS90 v0447 operational-status separation candidate

Changes are limited to removal of BOOT_CONNECTED as a Runtime state, operation-based PROJECT_STOP classification, boot result semantics, the mandatory operational-status separation lock, and regression tests. Project-specific source/mount evidence remains per-operation and is not inferred from CONNECTED.

This is a test candidate, not a promoted/official Runtime release.
