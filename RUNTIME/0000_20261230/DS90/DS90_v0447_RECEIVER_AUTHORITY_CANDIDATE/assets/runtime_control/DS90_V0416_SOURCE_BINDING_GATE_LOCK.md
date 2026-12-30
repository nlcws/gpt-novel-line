# DS90 v0416 | SOURCE BINDING GATE

STATUS: CANDIDATE / GENERIC RUNTIME / ON-DEMAND

1. A candidate design ZIP is not authority to adopt or register.
2. `request` is a structural HOLD artifact only, not a handoff queue.
3. Tags are inherited only from the archive's design tag register and verified cards. Never mine or rewrite cards as DB authority.
4. Only explicit item-level source-member, current-shelf locator, SHA-256, role and registration kind decisions can be bound. Verify the actual final materialized bytes.
5. `approval_receipt` is a declaration. The host, not this script, must confirm that the referenced user approval exists and actually authorizes design adoption and transfer preparation. Never promote an unverified receipt merely because a file says APPROVED.
6. `--test-only` output is audit-only and must never contain a serialized queue or be consumed as production `PASS`.
7. `PASS` from this binding gate is a technically verified pending queue, not DB COMMIT, not MT00 transfer, not a change to 000_C, not blanket scope or user adoption evidence by itself.
8. Actual transfer requires v0414 complete-item reconciliation and PKDB_CORE checks, then existing MT00 COMMIT after independent authorization.
9. All failure paths STOP without partial output, modified source archive or altered project shelves.
