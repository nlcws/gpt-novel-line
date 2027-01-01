# TS90 v002.1 | ADAPTIVE SECOND PASS SELECTOR

STATUS: TMP / CANDIDATE / NOT CANON. Runtime is a generic protocol validator, not an autonomous prose or literary-quality model.

## Activation

Explicit opt-in request field `secondPassPolicy: "ADAPTIVE"` with `intent: "FINAL_EDIT"`. Omission or `OFF` retains v002 behavior. This prevents the existing successful v002 sessions being silently reinterpreted as two-pass outputs. Version is distinct from v002; replay old sessions under original v002, not v002.1. No automatic canon adoption.

Full run: `SOURCE_PRECHECK → WHOLE_TEXT_SCENE_MAP → ISSUE_AND_EFFECT_AUDIT → [EDIT_PATCH / POST_EDIT_RECHECK]* → SECOND_PASS_SELECT → [SECOND_PASS_AUDIT → EDIT_PATCH / POST_EDIT_RECHECK]* → TITLE_DECISION → VISUAL_REFLOW → FINAL ...`. First-pass audit must reach an eligible KEEP, with no unresolved issue, before selector. When a selected second-pass audit returns KEEP and no unresolved issue, selector phase becomes COMPLETE. If all methods are SKIP, selector becomes COMPLETE without editing. Any new edit is validated by the existing edit/recheck/rollback rules. First-pass changes are not silently rewritten as second-pass changes; the immutable baseline stays frozen.

## Methods (multi-label)

- A `READING_FRICTION`: natural reading flow, pauses, clarity, prose-to-prose transitions.
- B `PHYSICAL_TIMELINE`: spatial/temporal/object state.
- C `SCENE_FUNCTION`: function, nonproductive repetitions, reader momentum.
- D `DESIGN_GOAL`: attainment and drift against authoritative design goals.
- E `LOSS_RECOVERY`: compare the received baseline against the confirmed first-pass text for accidental loss of characterization, humor and scene heat. Restoration is not automatic and cannot invent new facts.

The host/editor interprets the text and supplies the assessments. The machine validates anchored existence, method coverage, and selected-set determinism. Word counts, number of edits, and naive keyword search **do not** define literary precision.

## `SECOND_PASS_SELECT` host output

The host action contains confirmed first-pass text and SHA, received baseline SHA, first-pass audit, design goals, branch list and method catalog. Respond with the usual TS90 host result envelope, output:

```json
{
  "bodySha": "<sha256 confirmed text>",
  "baselineSha": "<sha256 received baseline>",
  "assessments": [
    {"method":"A","signal":"READING_FRICTION","verdict":"SKIP","reason":"...","expectedEffect":"..."},
    {"method":"B","signal":"PHYSICAL_TIMELINE","verdict":"APPLY","reason":"...","expectedEffect":"...","evidence":[{"scope":"CURRENT","anchor":{"start":0,"end":4,"quote":"..."}}]},
    {"method":"C","signal":"SCENE_FUNCTION","verdict":"SKIP","reason":"...","expectedEffect":"..."},
    {"method":"D","signal":"DESIGN_GOAL","verdict":"SKIP","reason":"...","expectedEffect":"..."},
    {"method":"E","signal":"LOSS_RECOVERY","verdict":"SKIP","reason":"...","expectedEffect":"..."}
  ],
  "selectedMethods": ["B"],
  "rationale": "...",
  "frozen": true
}
```

Actual anchors must be constructed from actual text; the above placeholders are documentary only, NOT valid runtime evidence. `scope` is `CURRENT` (first-pass confirmed text), `BASELINE` (received pre-edit input), or `SOURCE` (MACHINE_BYTES_PRESENT by sourceId). Any APPLY needs a valid CURRENT quote (>=2 visible chars). E needs both BASELINE and CURRENT anchor; D needs `goalIds` linked to read design goals. All five must have a separate assessment. `UNVERIFIED` results in HOLD, not quiet SKIP. `selectedMethods` must equal precisely the APPLY-method identifiers in canonical A,B,C,D,E order. At least one method may be selected, multiple may be selected, or zero may be selected. Valid negative SKIP remains a host attestation; machine cannot prove a defect absent.

The selection is frozen and hashed, replay validated on every resume. SHA mutation or incorrect scope is rejected. The API does not determine artistic merit from SHA hashes.

## `SECOND_PASS_AUDIT` output

Use the exact full audit output contract of `ISSUE_AND_EFFECT_AUDIT` plus:

```json
{
 "selectionSha": "<frozen selection.sha256>",
 "methodResults": [{"method":"B","verdict":"KEEP","issueIds":[],"reason":"...","actual":{"start":0,"end":4,"quote":"..."}}]
}
```

For each selected method exactly one result, either `KEEP` (zero new issues) or `EDIT_NEEDED` (>=1 OPEN/UNVERIFIED audit issue). Every OPEN/UNVERIFIED audit issue must be attributed to a selected method. An `EDIT` decision requires findings and the existing edit plan contract. `KEEP` must have none. Later `EDIT_PATCH` / `POST_EDIT_RECHECK` run the existing normal validation, loss checks, and budget enforcement. No second selector can be introduced after selection is frozen.

## Authority and safety

The design goal sources remain canonical as in v002; PW drafts and layer overlays do not become new fact authority. Check source, anchors, conditions, voice, cause, previous/next episode and loss by the existing mechanisms. No edit is needed merely to satisfy a method. User adoption required before removing TMP. Third-party review is optional, not implied by selector PASS.

## What is NOT demonstrated

- That a host truly found every defect, or chose the most effective strategy.
- That a SKIP has zero undiscovered errors, or a restored line improves reader response.
- That five differently written episodes statistically identify a best strategy.
- That TS90 has an embedded large language model which rewrites passages itself.

Measure the selector's recall/precision only after separately labeled human fault sets and same-episode counterfactual comparisons. Preserve real data and explicit UNKNOWN status.
