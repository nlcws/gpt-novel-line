# DS90 v0415 | DESIGN PACK INTAKE LOCK

STATUS: CANDIDATE / GENERAL RUNTIME / NO PROJECT-SPECIFIC CODE

1. An unapproved story/design PACK is an input candidate, not a registered SOURCE.
2. Source-of-truth for design tags is its authored design register. Story cards
   only establish equality with the register and may not supply new tags.
3. Before interpreting candidate facts, verify every declared SHA-256 and byte
   length, package entry safety, register coverage, one-card-per-item identity,
   duplicate tags and candidate DB status. Error => STOP.
4. `PASS_INTAKE_ONLY` proves only the input audit. Do NOT report design approval,
   `tagLinkQueue`, physical source placement, `source_role`, or PKDB COMMIT.
5. Do not guess SOURCE role from a G operational label or source media type.
   SOURCE path must be a real decided project shelf locator, not ZIP internal
   path silently promoted into current shelf authority.
6. On later user-approved adoption/transfer, reuse existing DS90-generated
   designerChangeSet + v0414 tagLinkQueue and handoff tool, with independent
   commit verification. No extra DB or 000_C edit is authorized here.
7. This intake tool is invoked on demand; no always-read burden added.
8. Supported PACK format is strict and intentionally fail-closed; new formats
   require a separately tested adapter, not a guessed schema.
