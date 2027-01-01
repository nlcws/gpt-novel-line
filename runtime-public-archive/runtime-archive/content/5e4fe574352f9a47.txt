# v0445適用時の境界
旧拡張索引機能の互換・明示検査用。通常設計の必須工程ではない。v0445は登録済みタグを減らさず、設計の一次登録後に司書が知識層を整備する。旧記述の置換・削減を現行の通常運用に使わない。

# DS90 v0430 | Normal design output -> existing live workspace (candidate)

STATUS: CANDIDATE / VERIFIED-AUTHORED DESIGN OUTPUT ADAPTER / NO HOST HOOK / NO PKDB COMMIT

## Purpose

During DS90 design work the AI selects useful, multi-axis source-grounded facets as part of its **normal design judgment**. The operator need not separately choose event IDs, base revisions, tag-ledger files, old PACKs or the search index. The existing `live-update` operation accepts the directly authored design result and converts it into v0426 events, then emits v0429's `DESIGN_WORKSPACE.json` for the existing `PROJECT_SEARCH` workspace binding.

## Source format

`DS90_DESIGN_OUTPUT_v001`:

```json
{
  "schema_version":"DS90_DESIGN_OUTPUT_v001",
  "project_key":"EXPLICIT_PROJECT_KEY",
  "items":[
    {
      "item_id":"DESIGN_ITEM_ID",
      "kind":"設計事項",
      "design_state":"CANDIDATE",
      "source_text":"SOURCE_TEXT_WITH_EXACT_EVIDENCE",
      "facets":{"人物":[{"value":"EXPLICIT_VALUE","quote":"EXACT_SOURCE_SUBSTRING"}]}
    }
  ]
}
```

Existing internal lane: `live-update --project-key ... --workspace LAST_DESIGN_WORKSPACE.json --design-output CURRENT_DESIGN_OUTPUT.json --out-dir NEXT_OUTPUT`. For first design step, omit `--workspace`. Legacy `--events` remains accepted, but `--design-output` and `--events` are exclusive. This is not a second public query API; `PROJECT_SEARCH` remains the sole search entrance.

## Behavior and boundaries

1. The adapter generates unique event IDs and revision counters internally, never asking the human to author them.
2. If the exact authored item matches its current staged version, it does nothing. For a change it delegates to the existing source-evidenced v0426 state engine; obsolete tags are removed from the **candidate** active index, history is retained.
3. A missing item in a partial design result is **not** a retirement or a proof that it is absent. Explicit `operation=RETIRE` with a reason is required. Repeating the same retirement does nothing; a contradictory reason STOPs.
4. Each facet must have a quotation actually present in the source text. The designer determines the semantic meaning. Literal substring proof does **not** independently prove that the tag's interpretation is correct. The adapter does not perform complete free-text semantic extraction, nor infer missing geography, events, relationship or canon status.
5. The output is only a staged `UNCOMMITTED_DESIGN_STAGE` snapshot. Real PKDB registration, SOURCE location, role, approval, current host persistence, and cross-chat automatic sync remain separate and unproven.
6. Mixed valid/invalid design items do not partially update the state or create an output directory; the same existing atomic output operation is used.
7. Validate project identity, revision, workspace digest and source/text facets before each update. `CONFIRMED` cannot be smuggled into candidate stages.
8. The Runtime must not reinterpret a standalone Markdown prose note as a complete, fully tagged `DS90_DESIGN_OUTPUT_v001` without DS90's own grounded semantic annotation. If no complete annotated design result is available, report it as pending rather than fabricate coverage or say the index was updated.

## Verification and outcome scope

Verify UPSERT, multi-axis tags, unchanged replay, candidate state replacement, explicit RETIRE, partial-result omission, stale workspace, tampering, unknown tags and actual supplied WI-03 source. Test old `--events` and existing `PROJECT_SEARCH` integration via v0429 workspace. Mechanical PASS does not prove comprehensive automatic tagging of arbitrary prose or deployment into the ChatGPT host. No changes to 000_C or PKDB CORE.
