# TS90 purposeful surface judgment | v002.7 candidate

**Purpose:** Make the host/editor actually reconsider the final manuscript's visible prose instead of treating a formatting pass as a substitute for editorial judgment. Generic runtime, no work-specific literary rule or target punctuation count.

## Default route

New `FINAL_EDIT` defaults `surfacePolicy: CONVERGED`. After first-pass consistency, optional adaptive second-pass exploration, and the last accepted post-edit recheck, the runtime issues `SURFACE_JUDGMENT`, before title decision and VISUAL_REFLOW. A backward-compatibility caller may explicitly set `surfacePolicy: OFF`; omission must not disable it. A completed v002.6 session does not automatically count as a completed v002.7 review.

The entire *current* confirmed manuscript is divided into contiguous bounded review windows. Both axes must be evaluated for **every** window:

- `STOP_AND_FLOW`: sentence-ending `。`/other punctuation, non-punctuation endings, sentence connection, subject omission, and the contrast between punctuation and a line break.
- `DIALOGUE_AND_PAUSE`: dialogue brackets `「」`/`『』`, dialogue attribution, spacing, empty lines, local silence and perceived rhythm. Bracket alternatives must not confuse speakers or established notation.

The host must compare KEEP and a concrete alternative for each axis with an excerpt anchor. `KEEP` means the text is intentionally better left as written, **not** “句点ありだから普通”, nor a blanket claim of correctness. The tool checks complete coverage, SHA binding, anchor intersection and a nonempty comparison. It cannot mechanically certify literary excellence. There is no target `。` count or prescribed bracket alternation.

## Reopen / revision loop

A `REOPEN` decision prevents a final PASS. It sends the problem back into `ISSUE_AND_EFFECT_AUDIT`; the host must raise a grounded, actionable `PROSE_MOTION` issue on the cited passage. The resulting lexical edit (including deleting/keeping `。`, changing quotes or significant spaces) uses `EDIT_PATCH` with the ordinary source evidence, locked-text protection and post-edit/whole-text loss checks. The decision map becomes stale after a confirmed edit, so `SURFACE_JUDGMENT` runs again over the new full text. No iteration means no creative edit can be claimed. Inability to solve within budget yields HOLD rather than a fake final PASS.

`VISUAL_REFLOW` remains layout-only (CR/LF and exact standalone `＊`). Do not smuggle punctuation or spaces into it. After a layout change, the existing `POST_REFLOW_EVIDENCE_REBIND` runs before final judgment. The final host must still exercise editorial quality judgment.

## Limits

This review adds a forced *opportunity for explicit judgment*, not a guarantee that the host really understood the prose. Every re-run must read actual sources and actually make new decisions; cached success artifacts and machine PASS are not semantic proof. Host evidence and manuscript quality must be reported separately.
