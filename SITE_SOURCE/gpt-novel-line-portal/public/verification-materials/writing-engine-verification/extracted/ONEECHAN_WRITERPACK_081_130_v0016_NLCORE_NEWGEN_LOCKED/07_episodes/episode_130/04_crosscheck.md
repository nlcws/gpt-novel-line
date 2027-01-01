# 第130話 04_crosscheck

item_id: ONEE-081130-130-CROSSCHECK
item_name: 第130話 ready × V2 × layer crosscheck
item_type: crosscheck
role: ready条件がV2とlayerとfrozenで値単位回収されているかを確認する
canon_status: verification_record
source_file_current: 07_episodes/episode_130/01_ready.md
source_lines_current: L1-L528
source_file_origin: o8/30_WRITER/READY_CARDS/130_writer_ready.md
source_lines_origin: L1-L509
target_process: verifier / pack_writer / correction_blade
target_shelf: 07_episodes/episode_130/04_crosscheck.md
condition_type: verification
created_at: 2026-06-25
updated_at: 2026-06-25
added_reason: project v0011 + v019_14fのwriterpack検査。

## 判定
PASS_PACK_CUTOUT_CANDIDATE

## 値単位対応表
| condition_id | value | source_current | source_origin | targets | status |
|---|---|---|---|---|---|
| ONEE-081130-130-WORLD-AXIS | 作品核 / 生活着地 | 02_world_axis_used.md L1-L42 | project:10_CANON/030_WORLD_AXIS_REGISTRY_v0010.md L1-L55 | 02_v2 / 03_layer / 05_frozen | PASS |
| ONEE-081130-130-KERNEL | 今回の核 | 01_ready.md L45-L53 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L26-L34 | 02_v2 / 05_frozen | PASS |
| ONEE-081130-130-REQUIRED | 必須要素 | 01_ready.md L65-L75 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L46-L56 | 02_v2 / 05_frozen / 06_execution_queue | PASS |
| ONEE-081130-130-CONCRETE | 画面具体 | 01_ready.md L79-L84 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L60-L65 | 02_v2 / 05_frozen / 06_execution_queue | PASS |
| ONEE-081130-130-SCENE | 場面構成 | 01_ready.md L85-L88 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L66-L69 | 02_v2 / 06_execution_queue | PASS |
| ONEE-081130-130-LAYER | レイヤー | 01_ready.md L453-L453 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L434-L434 | 03_layer / 03_layer_binding_manifest.json | PASS |
| ONEE-081130-130-FIXED | 固定層 | 01_ready.md L504-L514 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L485-L495 | 05_frozen | PASS |
| ONEE-081130-130-HEAT | 熱量層 | 01_ready.md L515-L523 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L496-L504 | 02_v2 / 05_frozen / 06_execution_queue | PASS |
| ONEE-081130-130-FORBID | 禁止線 | 01_ready.md L493-L503 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L474-L484 | 05_frozen / 10_stop_rules | PASS |
| ONEE-081130-130-CLOSING | 戻し先 | 01_ready.md L403-L409 | o8/30_WRITER/READY_CARDS/130_writer_ready.md L384-L390 | 05_frozen / 03_layer closingVector | PASS |

## 未対応
- なし

## 衝突
- なし

## 注意
- このcrosscheckは読了代替ではない。
- 01_ready / 02_v2 / 03_layer / 03_layer_binding_manifest.jsonを読まずに05_frozenへ進まない。
