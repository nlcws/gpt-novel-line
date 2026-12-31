# TS90 v002.5 | V28_DEFAULT_ON_EDITOR_POLICY

STATUS: CANDIDATE / NOT CANON. Generic editor policy; no work-specific facts.

## Rule
- `layerUse` omitted -> `ON`, explicit `ON` -> `ON`. `OFF` only via an authoritative episode application or `offExplicit:true`, `offAuthority:USER_EXPLICIT|DESIGN_EXPLICIT`, and `offReason` (design-sourced OFF also needs episode layer data).
- The resident v28 **is always read/verified** at boot. `ON` is not the exceptional `FULL`. Never activate all optional sublayers by guessing.
- If a provided episode-specific EP_LAYER has a valid bound contract, its `SELECT/PRESET/FULL/OFF` activation is authoritative for the episode; no shadow dynamic insertion. Missing application may not be invented.
- With a manuscript but without EP_LAYER, **use the existing resident v28 anyway** for prose processing. At WHOLE_TEXT_SCENE_MAP require host-created `v28ProsePlan`: body/v28 hashes, quoted body anchors, actual v28 field names, at minimum SURFACE_AXIS/PRESSURE_AXIS/ROUTING_AXIS, intended effect and rationale. No plot/world/character facts derive from these fields.
- The selected plan is frozen. Audits for the same manuscript always require a `v28Review` for each selected field; changed text requires fresh body anchors. Unverified effects cannot be treated as a final PASS.
- Distinguish `v28LayerStatus` from `episodeLayerStatus` in reports. `EPISODE_APPLICATION_NOT_PROVIDED` means only the work-specific external selection is absent, not that v28 was disabled.
- External canon and continuity absent -> `NOT_VERIFIED_NO_EXTERNAL_CANON` even when v28 prose processing succeeds.
- Textual/editorial meaning is judged by the host. The machine checks only evidence shape, origin and anchor consistency; it cannot prove artistic merit.
