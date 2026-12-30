# IM80 v013 / RELEASE r001 — verification record
Date: 2026-12-19 (JST). Base: IM80_v013_IMAGE_RUNTIME_CANDIDATE_v011.zip, SHA-256 05496408bba4d0057b236e0cd75de9323607c18d85e53e344107641646057290.

## Status
- STATIC_CONTRACT_CHECKS: PASS (local).
- INPUT_PLAN_UNIT_TEST: PASS, 16/16, executed via `PYTHONDONTWRITEBYTECODE=1 python -m unittest discover -s tests -v` with Python 3 and Pillow available.
- CURRENT_PROJECT_MOUNT_LINK_CHECK: PASS, 11/11 current character BODY links, G roster, active BODY path registry, BODY bytes SHA-256; active bridge exists for each. Current IC explicitly decouples versions and does not require provider receipt. No Project mutation; no change to BODY/character/voice sources.
- ACTUAL_SESSION_REFERENCE_TRANSPORT_REPLAY: PASS within local checker: 3 individual BODY sources (SHA-256 equal to current BODY archive) + 3 wardrobe sources (exact archive PNG SHA-256 matches). Six direct inputs against the recorded cap of five rejected. Three direct BODY plus one direct wardrobe plus one lossless two-wardrobe PNG accepted as five. EA rectangle [0,0,1086,1448], NUL [1086,0,2208,1402] (half-open, zero-based). Both exact RGBA pixels matched original. Local replay digest/argument check passed, not a live invocation or genuine user approval.
- ZERO_START_CONTRACT and COMPOSITION_MODEL body unchanged (release heading only).
- All predecessor payload paths retained; no canon bitmap, template or Project payload in Runtime. Active titles/IDs synchronized; stale v011 Project pins and fixed roster counts removed, historical records preserved.
- Original v011 ZIP hash unchanged. Distribution manifest excludes itself from payload listing; outer ZIP verification performed at packaging outside this record.

## Limits
This is a release-format, locally tested Runtime, not installation/Project adoption evidence. No new image tool call performed with r001; Host-specific invocation/actual image QA and conversational behavior after remount remain UNVERIFIED. Prior historical image generation is not a test of this release. The local checker validates the supplied observable path-mode representation, not source authority selection, actual Host tool availability or its internal receipt. Rich attachment-mode/proprietary tool adapters remain contractual. All original regression scenarios remain specified; the new 16 local tests are not claimed to execute all historical image-generation regressions.

## Changed active contract boundaries
Input-plan feasibility before PRE; actual arguments frozen; one approved invocation; mandatory visible/count observation distinct from explicitly allowed occlusion; no-image error is not an image-quality result. Existing world-first composition, independent Project authorities, user adoption and canonical immutability remain.

## Upgrade
Replace only the selected IM80 Runtime after user adoption. Retain v011 for rollback. Do not overwrite 000_IC, G, BODY or CA; no canon migration implied. Existing approval is invalid after Runtime remount; issue fresh PRE.
