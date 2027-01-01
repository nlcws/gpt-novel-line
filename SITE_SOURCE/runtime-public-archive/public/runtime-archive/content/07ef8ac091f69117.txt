# TS90 Cross-work visual house style | candidate v002.8

**Scope:** All new `FINAL_EDIT` sessions use `displayPolicy: UNIFIED` by default. The purpose is to obtain a consistent reading surface after TS90 editing irrespective of the author's original line spacing. `displayPolicy: OFF` is a deliberate historical-compatibility override, not the preferred normal pipeline. Applies as a **shared presentation grammar**, never a quota of punctuation marks or forced identical paragraphs.

## Shared presentation grammar

1. **Meaning/breath paragraph:** Break a passage where the reader's focal action, thought, speaker, or information load changes. Existing line breaks are data to reconsider, not authoritative style instructions. If two manuscripts contain equivalent prose with different original spacing, they should converge toward the same visible organization when the narrative intent is the same.
2. **Dialogue:** Each speech turn must be readable and attributable. Adjacent dialogue is allowed where that pace is intended; a blank line serves a pressure shift rather than a compulsory one-line spacer. The identity of 「」/『』 is separately protected by `SURFACE_JUDGMENT`.
3. **Narration:** Short gestures and observations should breathe. Group intentional repeated actions or escalating beats, not every isolated sentence by mechanical rule. Never mirror a dense author paragraph only because it was dense.
4. **Scene:** A standalone `＊` is reserved for actual scene/time/setting viewpoint boundaries, and spacing around it is deliberate and consistent.
5. **Punctuation:** Whether to retain 。, comma, or bracket is a literary decision under `EDIT_PATCH` and `SURFACE_JUDGMENT`. `VISUAL_REFLOW` only moves line breaks and permitted `＊`. A layout pass does not quietly change lexical data.
6. **Whole-work and cross-work quality:** Reevaluate the entire displayed manuscript against this contract, not a before/after count or layout copied from its input. Host judgment compares KEEP with a specific alternative for every text window. Indicate unusual presentation only for an actual dramatic reason; no generic waiving away dozens of dense passages.

## Enforcement

After `VISUAL_REFLOW` and any `POST_REFLOW_EVIDENCE_REBIND`, `DISPLAY_STYLE_AUDIT` covers every UTF-16 text window, binds each observation to hashes and anchors, and checks the shared profile `TS90_OPEN_BREATH_HOUSE_v001`. The mechanical guard detects egregious dense layout, overloaded blocks and excessive empty spacing. Its thresholds are **alarm boundaries**, not target values or machine proof of literary quality. If a guard fires or the host detects inconsistent paragraphs, reroute to VISUAL_REFLOW. New layout must be checked again; the loop is bounded and exits HOLD if it cannot converge. A full-edit success without this gate is prohibited by default.

**Caveat:** This is a universal fiction-prose house profile. Nonfiction/poetry/technical formats may need a separately authorized presentation profile or explicit OFF. Do not force poetry into fiction layout merely to appease the guard. Host literary judgment and user review remain necessary. Recorded machine evidence never proves subjective quality.
