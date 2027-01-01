# IM80 v013 CHANGELOG (candidate history and release)

## Added
- 4-mode lifecycle: ROUGH / CANONIZATION / CANON_ASSET / ILLUSTRATION
- canon absence routes to ROUGH instead of global STOP
- explicit canon promotion gate
- Prompt Compiler separation
- Hard Constraint layer for coordinates/ruler/template/text/clipping
- Partial LKG for accepted regions
- failure isolation: image call FAIL does not stop unrelated workflow
- resident generic three-view character sheet template

## Changed
- direct reference binding is mandatory when canon exists and the current mode needs canon, but is not a prerequisite for creating a brand-new rough character
- CANON_ASSET forbids whole-template redraw as the default route
- exact geometry is not considered satisfied by prompt wording alone
- sheet text/layout should be deterministic when exactness matters

## Preserved
- v012 direct image binding hardening
- expression source separation
- visible part locks
- review/approval/tool-call preflight interlock
- post-fail no-blind-reroll rule
- `000_IC.zip` read-only generation boundary


## Candidate package revision v002
- added dedicated project canon asset shelf interface: `012_CA_v001.zip`
- accepted heavy three-view/character-base assets route to `012_CA`, not `000_IC` by default
- added linked text-canon registry model with locator + hash validation
- reference binding now prefers accepted `012_CA` visual canon before `000_IC` supporting imagery


## candidate v003 / 2026-09-23
- image semantic band normalized to 01x
- 000_IC restored to control-only role
- added 011_G local image gate
- moved reusable canon shelf from 000_CA to 012_CA
- reserved 019_* for temporary event/special/collab source packs
- final/event/one-off artwork excluded from permanent mount by default
- loose root README packaging dependency removed


## v004 mount-shape correction
- 000_IC control shelf now uses C-style ZIP-root contents, not an inner `000_IC/` wrapper.
- helper residents live at root paths `IMT00/`, `SP00/`, `MT00_BOOTSTRAP_EA/`.
- control state path normalized to `000_IC/02_CONTROL_STATE`.
- removed legacy assumptions that visual assets live inside 000_IC; reusable canon belongs to 012_CA and task overrides to 019_* / explicit references.


## v005 manifest sync / zero-start alignment
- synchronized runtime identity to candidate v005
- regenerated stale manifest entries found in v004
- added explicit ZERO_START contract for `000_IC + 011_G_v000 + 012_CA_v000`
- zero-start keeps `019_*` absent until task-bound input exists
- no change to the four-mode creative routing or parallel-root policy

## v007 character-canon authority / open-slot correction
- revision number corrected to v007 because candidate v006 was already occupied; this is the character-canon/open-slot update
- added `IMAGE_CHARACTER_DETAIL_CANON_SPEC.md`
- TEXT CANON is now semantic/authority primary; IMAGE CANON is a scoped visual anchor
- removed the old blanket rule that treated image canon as primary and text as subordinate
- added per-field `LOCKED / SOFT / OPEN / N/A` status
- OPEN is not missing data: explicit `RESOLVE_OPEN` may generate candidates for canonization
- added `RENDER_EXISTING / RESOLVE_OPEN / EVENT_SPOT` intents without increasing the 4 lifecycle modes
- added Behavior Anchor as dynamic-identity visual reference; exact pose remains task-local by default
- separated CURRENT STATE from persistent character canon
- added EVENT_LOCAL / SPOT no-propagation boundary
- updated review, source resolution, reference binding, visible-part lock, prompt compilation, preflight and validation accordingly
- no change to mount bands or parallel-root architecture



## v008 external canon-template / per-character canon-pack split
- removed embedded resident character-sheet template assets from Runtime package
- added `CANON_TEMPLATE_INTERFACE.md`; standardized BODY / EXPRESSION / REACTION sheet creation now requires a user/task-supplied external generic template PACK
- template PACK is tooling input, not 012_CA canon and not a normal-generation dependency
- missing template stops only standardized CANON_ASSET creation; normal ILLUSTRATION / EDIT remains available
- standardized minimum image core is BODY / EXPRESSION / REACTION
- outfits and accessories are optional extensions; one-off clothing may remain TASK_LOCAL
- persistent outfit categories pair CLOTHES + ACCESSORY and may include STANDARD / CASUAL / ROOM / EVENT
- preferred accepted canon packaging is 1 character = 1 `012_CA_<CHARACTER>_vNNN.zip`
- per-character pack may bundle the required TEXT CANON subset plus provenance to reduce cross-pack reads
- template version and Runtime version are explicitly decoupled
- legacy grouped `012_CA` packs remain readable during migration; Runtime does not silently rewrite them

## v009 chat-image iteration / composition preflight hardening
- added `CHAT_IMAGE_ITERATION_CONTRACT.md`
- user-visible PRE_GENERATION_REVIEW is now mandatory before every image call, in a prior assistant turn
- PRE review now exposes GENERATION UNIT and COMPOSITION PLAN instead of relying on internal composition only
- every image call requires a visible POST_GENERATION_REVIEW before another image call
- user corrections invalidate the previous review and require a new review/approval cycle
- standardized CANON_ASSET whole-sheet redraw by image engine is now forbidden
- canonical sheet flow is component generation -> post-check/LKG -> deterministic template composition/text
- BODY full-body canon components require head-to-toe visibility and keep-aspect containment
- anatomy compression, leg shortening, non-uniform scaling, or cropping to force a body into template regions are forbidden
- clarified ACTION-CROP frame-out rules do not apply to BODY full-body canon panels


## v010 BODY canon work-level parity / base-wear standardization
- added `BODY_CANON_STANDARDIZATION_CONTRACT.md`
- BODY base wear is explicitly non-identity authority and may be any body-readable garment
- within one work / BODY canon series, all characters must use the same BODY base-wear specification for comparison stability
- BODY sheets within a work must carry the same required information volume and field set
- the same information must appear in the same template regions / panel positions for every character
- unknown values remain UNCONFIRMED / OPEN / N/A; they are not filled for visual completeness
- template geometry, character identity, and work-level base-wear specification are now explicitly separated
- BODY promotion now requires work-level base-wear parity, information parity, and placement parity in addition to identity/body validation
## v011 / 2026-10-11
Rebuilt startup paths after 10-of-10 BODY v008 cutover, new 011_G_v002, 012_CA_v002 x10, 000_IC state, and no legacy BODY fallback. No new image generation/acceptance.

## RELEASE r001 / 2026-12-19
- Consolidated v011 candidate contract headers and release metadata; historical entries above are retained as history.
- Replaced stale fixed NT90 mount pin with G/control-led resolution; shared BODY links and independent versions supported without Project migration.
- Added actual tool input plan before PRE, including capacity check, lossless wardrobe-only transport and immutable approval binding; distinguished read, prepared, submitted and inspected.
- Added A24–A29 and no-image POST/visibility evidence states. Preserved four lifecycle modes, existing composition/physics, identity, authority, LKG, no blind retry, template separation, ZERO_START behavior.
- Included optional local path-mode validator and reproducible regression tests; Host use and formal installation are separate.
