# v0445適用時の境界
旧拡張索引機能の互換・明示検査用。通常設計の必須工程ではない。v0445は登録済みタグを減らさず、設計の一次登録後に司書が知識層を整備する。旧記述の置換・削減を現行の通常運用に使わない。

# DS90 v0417 | Design-time multi-axis tags and provenance gate

STATUS: CANDIDATE. This lock governs tag **design**, not canonical assertion or user approval.

1. Tags are assigned from **verified current design evidence at design stage** and recorded in `designerChangeSet.search_terms[]` / `04_DESIGN_TAG_REGISTER.csv`; they are not generated at CARD, PACK or transfer time.
2. Cover useful independent axes where applicable: work/episode identity, participating people and their role, place/time, object/motif, acts/decisions, relationships, uncertainty, explicit authority/forbidden jumps, local outcome, publication risk. Not every story needs all axes. No numeric minimum or fixed vocabulary imposed.
3. A tag is useful when it answers a plausible query and helps distinguish sources under **AND** or supports **reverse** retrieval. Examples: `舞台:工房` + `判断:未確認を断定しない` vs. `状況:野良ちゃん不在` + `時系列:EP050同時期想定`. Keep broad tags as joining keys AND specific tags as discriminators.
4. Distinguish `確定`, `候補`, `想定`, `不明`, `禁止`: candidate events cannot become confirmed real-world/canon facts by indexing them. A negative boundary is not evidence of a positive event.
5. In compatible design ZIPs the optional `04_DESIGN_TAG_FACETS.json` is an audit map from newly proposed terms to a verbatim source fragment; it must be verified against the source PACK and match the authoritative CSV and CARD surfaces exactly. Evidence substring matching is mechanical; semantic fit must still be editorially reviewed.
6. Do not force extra tag fields into the PKDB CORE v009 schema. `search_terms` is its supported index, and DS90 handles K01 clause-AND and candidate reverse lookup. Relationships can later become explicit RELATION records only through authorized design/provenance input.
7. Preserve all tags exactly during inheritance; changing them requires an explicit revised upstream design. In case of mismatch STOP. On missing role, shelf link, user approval or COMMIT, HOLD/STOP without mock success.
8. v0417's sidecar is **optional for legacy PACKs** and **recommended for new multi-axis design**. The optional gate is strict when the sidecar exists, including absence of unsupported extra terms and missing quotes.

Never auto-commit PKDB, create SOURCE locator, claim canonical adoption, or change 000_C from this process.
