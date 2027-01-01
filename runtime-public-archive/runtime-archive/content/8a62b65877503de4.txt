# TS90 v002.9 | series display layer (external mount, candidate)

`TS90_OPEN_BREATH_HOUSE_v001` is the common minimum and does not become a universal fixed type layout. A separately supplied **series display layer** controls recurring visual grammar for a series: visual size and rhythm of prose beats; dialogue adjacency and turn grouping; blank-line pressure; scene separators; intentional handling of punctuation; and exceptions. Literary and causal correctness remain under first/second-pass editing.

## Authority and specificity

- User-locked literal text/safety/character identity always remains protected. Common reading-surface minimum is not replaceable by an external layer.
- Series layer specifies permissible tendencies within that minimum, not a way to rewrite character facts or impose a universal quota.
- Episode-specific dramaturgy may justifiably depart from series tendencies, but the host must report an anchored `INTENTIONAL_EXCEPTION` with a reason and a concrete alternative.
- Existing manuscript line breaks are never treated as authority. A series is identified by explicit `request.seriesId`; never inferred from title or character names.
- An explicitly identified series MUST provide `request.seriesDisplayLayer` during FINAL_EDIT. If missing, HOLD. No false "series-consistent" success.
- New series without approved final samples can start with a rule-only layer; reports explicitly state `NO_APPROVED_REFERENCE_SUPPLIED`, meaning **cross-episode matching is not independently demonstrated**. Add approved samples as soon as available.

## Example request fragment (fictional series)

```json
{
  "seriesId":"example.serial",
  "seriesDisplayLayer":{
    "schema":"TS90_SERIES_DISPLAY_LAYER_v001",
    "seriesId":"example.serial",
    "version":"v001",
    "profileId":"example.serial.display.v001",
    "baseProfile":"TS90_OPEN_BREATH_HOUSE_v001",
    "rules":[
      {"id":"PARA01","domain":"PARAGRAPH","direction":"Narrative beats have readable boundaries, without inheriting the incoming paragraph density.","boundary":"Do not split a single uninterrupted motion merely to satisfy spacing statistics."},
      {"id":"DIAL01","domain":"DIALOGUE","direction":"Quick two-way turns may stand adjacent; empty lines mark shifts of pressure.","boundary":"Protect distinct speaker identity and deliberate silence."}
    ],
    "references":[
      {"id":"APPROVED_001","episodeId":"EP001","status":"APPROVED_FINAL","text":"An actual approved passage goes here.","sha256":"SHA-256 over exactly the supplied UTF-8 text"}
    ]
  }
}
```

Do not attach arbitrary draft samples as approved references. Reference SHA is validated, but the host must obtain approval/provenance separately: "APPROVED_FINAL" is a caller declaration, not an authenticated external signature. The `PARA01` above is only a fictional identifier and is not a runtime-specific built-in rule. Real requests must use exact SHA-256 and actual approved texts. An empty `references:[]` is accepted for a new series.

## Host audit result for DISPLAY_STYLE_AUDIT

The existing shared profile checks and per-window coverage remain mandatory. When `assignment.series` is not null, the result must ALSO include (for **every display window**, an individually anchored `windowChecks` judgment):

```json
{
  "seriesReview":{
    "seriesId":"example.serial",
    "profileId":"example.serial.display.v001",
    "layerSha":"exact assignment.series.layerSha",
    "windowChecks":[
      {"id":"W1","windowSha":"exact assignment.windows SHA","verdict":"ALIGNED","reason":"checked this entire window against the series visual grammar","alternative":"concrete different layout considered","actual":{"start":0,"end":1,"quote":"A"}}
    ],
    "ruleChecks":[
      {"id":"PARA01","ruleSha":"exact rule.ruleSha","verdict":"APPLIED","reason":"specific comparison with series grammar","alternative":"different layout considered","actual":{"start":0,"end":1,"quote":"A"}}
    ],
    "referenceChecks":[
      {"id":"APPROVED_001","sha256":"exact reference.sha256","verdict":"ALIGNED","reason":"series consistency comparison","comparison":"specific difference/parallel with approved sample","actual":{"start":0,"end":1,"quote":"A"}}
    ]
  }
}
```

Anchors must bind to the **current finished manuscript**, not to the sample text. All display windows, rule IDs, and reference IDs must be covered exactly once; `REBUILD` loops to VISUAL_REFLOW, then invalidates the prior audit and rechecks the updated body. Series SHA binds the version and all reference content to the session/event replay. `displayReview.series.status='PASS'` is a mechanical **host-attested** audit; it is not automatic proof of consistent taste, grammar or quality. Source facts never flow from the style references into canon.

**Non-goal:** matching paragraph-length histograms mechanically or copying exemplars. Consistent series grammar must allow a chase scene, comic exchange and reflective scene to differ without looking like three unrelated editing lines.
