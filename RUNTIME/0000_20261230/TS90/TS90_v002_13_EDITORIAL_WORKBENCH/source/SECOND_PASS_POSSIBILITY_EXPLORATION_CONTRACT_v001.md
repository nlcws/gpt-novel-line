# TS90 v002.3 | Divergent second-pass possibility exploration

STATUS: `TMP / CANDIDATE / NOT CANON`. **Generic** host-model workflow. Literary quality cannot be measured or certified by the JavaScript validator.

## Aim and limits

**First pass:** keep the existing source/authority/consistency audit and repair loop. Do not begin literary expansion while hard contradictions or unknown authority remain. A first-pass KEEP does not mathematically prove 100% consistency.

**Second pass:** prevent anchoring on the first proposed edit, earlier accepted edit, rigid method catalog, simple shortening, or the editor's last favorite style. Before A-E selection, deliberately consider different directions, including **KEEP** and work-specific alternatives. The list is a proposal space, never an instruction to perform every technique. A candidate can be rejected for source, cost, style, or reader effect reasons without forcing implementation.

**Activation:** with `FINAL_EDIT`, set **both** `secondPassPolicy:"ADAPTIVE"` and `possibilityPolicy:"DIVERSE"`. The older `OFF`/ADAPTIVE-only behavior is retained for compatibility. This version is v002.x, **not v003**. Old sessions are not automatically migrated across Runtime identities.

## Host sequence

`FIRST_PASS KEEP` → `SECOND_PASS_POSSIBILITY_MAP` → `SECOND_PASS_SELECT` (A-E lenses, grounded) → optional `SECOND_PASS_AUDIT` → edit/recheck/rollback loop → title → lexical/layout finalization → final editorial verdict.

`SECOND_PASS_POSSIBILITY_MAP` output for a particular first-pass text must be an object:

```json
{
 "bodySha":"<sha256 of first pass confirmed body>",
 "baselineSha":"<sha256 of received manuscript>",
 "options":[
  {"id":"KEEP_NOW","mode":"KEEP","feasibility":"VIABLE","reason":"What is already working and why.","readerEffect":"Effect on reading.","lossRisk":"Potential benefit forgone.","evidence":[{"scope":"CURRENT","anchor":{"start":0,"end":10,"quote":"<actual 10 characters>"}}]},
  {"id":"LOCAL_TUNE","mode":"LOCAL","feasibility":"VIABLE","reason":"Concrete candidate from text.","readerEffect":"A different reader effect.","lossRisk":"Potential flattened rhythm.","evidence":[{"scope":"CURRENT","anchor":{"start":0,"end":10,"quote":"<actual 10 characters>"}}]},
  {"id":"BIG_REWORK","mode":"RESTRUCTURE","feasibility":"REJECTED","reason":"Why an ambitious alternative would damage this work.","readerEffect":"What it might improve.","lossRisk":"What it would lose.","evidence":[{"scope":"CURRENT","anchor":{"start":0,"end":10,"quote":"<actual 10 characters>"}}]}
 ],
 "comparisons":[
  {"id":"KEEP_NOW","gain":"Strength retained.","cost":"Missed possibility.","whyNotOrWhy":"Why chosen or not."},
  {"id":"LOCAL_TUNE","gain":"Potential gain.","cost":"Possible loss.","whyNotOrWhy":"Why chosen or not."},
  {"id":"BIG_REWORK","gain":"Potential gain.","cost":"Possible loss.","whyNotOrWhy":"Why chosen or not."}
 ],
 "preferredId":"LOCAL_TUNE",
 "preferenceReason":"Comparative judgment on the actual manuscript.",
 "uncertainty":"RESOLVED",
 "frozen":true
}
```

Placeholder quotes are documentation only. Host must use exact present source text offsets (UTF-16) and honestly state the comparison. A `SOURCE` evidence anchor must point to actually read/received material. An option with `mode:"RESTORE"` and `feasibility:"VIABLE"` also requires a `BASELINE` anchor. `mode:"OPEN"` requires a nonempty `openDirection` describing an unlisted work-specific approach. Accepted modes are KEEP, LOCAL, RESTRUCTURE, RESTORE, FULL_REWRITE, OPEN. These are **broad description tags, not a literary method whitelist**. Every option (including KEEP and rejected routes) needs grounded current-text evidence; at least 3 options across 3 distinct tags to avoid a one-track plan. Rejecting options is allowed. If there is not enough evidence to compare or decide, respond with `control:"HOLD"`, or `uncertainty:"UNRESOLVED"` for an explicit stop. Do not invent a diagnosis to make the gate PASS.

The Runtime freezes the map with a hash, along with both body SHAs. In `SECOND_PASS_SELECT`, the host must send `possibilityMapSha`, `chosenPathId` of a viable option, and `pathChoiceReason`. If the preferred option changes, provide `changeOfMindReason`. This output also supplies the pre-existing five A-E assessments (multiple/none possible). If no A-E method is selected but a non-KEEP path is preferred, provide `noEditReason` explaining why the candidate is no longer worth auditing. The selected path is **not** a mandatory writing command: the model may KEEP or pivot with genuine reasons after further reading.

For a selected-method `SECOND_PASS_AUDIT`, provide `pathOutcome:{mapSha,pathId,verdict,reason,actual}`. `verdict` is `FOLLOW`, `KEEP`, or `PIVOT`. For `PIVOT`, add `newDirection` and `pivotReason`. `actual` is an anchor in the **current** text. Every selected method still requires the usual grounded finding or KEEP verdict. A map is not sufficient proof that edits were useful; the existing edit and outcome-comparison gates apply.

## Final comparison against the possibility map

At `INDEPENDENT_REVIEW_BOUNDARY` under DIVERSE policy, the EDITOR_FINAL_JUDGMENT host output must additionally provide:

```json
{
 "possibilityFinalReview":{
  "mapSha":"<frozen possibility map hash>","firstPassBodySha":"<SHA of first-pass text>","finalBodySha":"<SHA of final text>",
  "optionReviews":[{"id":"KEEP_NOW","disposition":"NOT_USED","gain":"What it would preserve.","loss":"What it would forgo.","reason":"Why."}],
  "finalChoiceId":"LOCAL_TUNE","finalReason":"Why this is the best current whole-work result.",
  "remainingRisks":"Real risks still present, or explicit absence of detected risks.",
  "unresolvedMeaningfulIssue":false,
  "actual":{"start":0,"end":10,"quote":"<actual text>"}
 }
}
```

`optionReviews` must include every frozen option exactly once with `USED`, `NOT_USED`, or `UNTESTED`. Do not call an unexecuted strategy successful. If the final choice differs from the selector's choice, include `changeReason`; `finalChoiceId:"NEW_DIRECTION"` additionally requires `newDirection`. `unresolvedMeaningfulIssue:true` is HOLD, not a PASS. A final host comparison is an informed editorial judgment, not a machine-verified literary ranking.

## Convergence and bias

- **Explore broadly, edit selectively.** No score derived from punctuation, word count, edit count, or option count judges quality.
- **Re-read sources, not just the latest draft.** Preserve the first-pass source authority, original material, character/voice locks, continuity, outcome goals, and actual changes.
- **No fake diversity.** A superficial 3-option list with unsupported assertions is not meaningful exploration even if structurally accepted. The editorial host must assess whether proposals are substantively different; the validator only checks distinct tags and evidence presence.
- **Convergence is not unlimited repetition.** Re-run while credible further improvement exists, KEEP when edits are likely to degrade or churn, HOLD on unresolved evidence/authority/budget; the host may revise a former editorial PASS if new reasons justify it.
- **A-E are lenses, not ceilings.** The `OPEN` direction and existing global reassembly allow work-specific experimentation without special-casing one title or franchise.
- **Output honesty.** Runtime PASS validates route, evidence bindings, and archive integrity, not the model's actual semantic completeness, diversity, or artistic quality.

No project-specific characters, events or style values belong in the generic core. Authoritative content and edition-specific visual style belong to external work sources.
