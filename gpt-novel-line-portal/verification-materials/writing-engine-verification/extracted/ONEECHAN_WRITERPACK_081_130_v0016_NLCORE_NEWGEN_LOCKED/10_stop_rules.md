# 10_stop_rules v0016

item_id: ONEE-081130-v0016-STOP-RULES
role: pack writer stop rules / process gate
created_at: 2026-06-27

## STOP
- 01_ready.md または 02_v2.md を読まずに本文へ入る。
- 03_layer_binding_manifest.json を本文条件源として読む。
- 04_crosscheck.md を本文源化する。
- 05_frozen.md をready/V2/layerの読了代替にする。
- source_file_current / source_lines_current が現ZIP内で解決しない。
- autoInsert / dynamicOverlay / profileActivates が true。
- 1話フォルダ総量を本文上限として扱う。
- 梱包さん生成証明なしにWRITE候補扱いする。

## 非STOP
- source_origin_only の o8.zip が外部マウントされていないこと。
- PROJECT_SIDE_FULL_CONVERGENCE_LOCKED が外部ZIPとして再マウントされていないこと。ただし本パック内のproject snapshotとSHA記録を読む。
