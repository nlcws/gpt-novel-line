# TS90 new FINAL_EDIT default convergence contract v001

Status: v002.6 candidate, not canon. This is a generic policy; no per-work facts.

## Objective

A new FINAL_EDIT receives full manuscript, applicable available sources and resident v28. First pass aims to eliminate all detected inconsistencies, uncontrolled inventions and source drift within verified scope. At first-pass KEEP, second pass **must** map distinct plausible improvement directions grounded to current text and source material, including KEEP, before adaptive editorial selection and audit. The host may edit nothing if KEEP wins. Selection is evidence-bearing, not a quota on revisions.

## Defaults and compatibility

For a new FINAL_EDIT request, omitted `secondPassPolicy` resolves to `ADAPTIVE`; omitted `possibilityPolicy` resolves to `DIVERSE` when second pass is adaptive. These effective values are exposed in every pending action and in editorReport, without altering the immutable request. Explicit `secondPassPolicy:OFF` intentionally preserves older one-pass workflows; unless the operator overrides it, possibility also resolves OFF. Explicit `possibilityPolicy:OFF` can retain only adaptive A-E without the divergent map. Contradictory `DIVERSE` with explicit second-pass OFF is invalid. Non-final routes never receive these defaults.

No silent conversion of previously saved v002.5 sessions: restore them with their original Runtime or re-run from their original immutable inputs in v002.6. An old successful editorial decision can serve as a regression fixture, but it does not prove a fresh literary judgment.

## Convergence and authority

All accepted edits require whole-text recheck and comparison with prior/base material, after which further issues return to EDIT_PATCH, HOLD or KEEP. The divergent map is a requirement to **consider**, not to perform, a new edit; it is never authority to rewrite canonical facts. A second-pass change can reopen consistency issues. Runtime PASS is machine evidence, not a fiction-quality or absolute consistency certificate. Iteration exhaustion requires explicit HOLD/extension, never a fake PASS.

## Source availability

Story pack remains optional. Resident v28 defaults ON. With no external canon, only internal manuscript consistency and prose effects can be examined, with external confirmation explicitly UNVERIFIED. External source claims must be actually supplied and read; prior `PASS` labels inside the manuscript do not count.

## v002.7 addendum | purposeful presentation review

`surfacePolicy` defaults to `CONVERGED` for fresh FINAL_EDIT; explicit `OFF` is compatibility-only. The full-body `SURFACE_JUDGMENT` must be completed after the edit loops and before TITLE_DECISION/VISUAL_REFLOW. Its REOPEN verdict returns to grounded prose-motion editing and forces a new full-body presentation review after changes. See `source/PURPOSEFUL_SURFACE_JUDGMENT_CONTRACT_v001.md`.
