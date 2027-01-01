# 04_layer_common v0010

item_id: ONEE-081130-v0010-LAYER-COMMON
item_type: layer_common
role: このパックの共通レイヤー条件とcurrent key方針
canon_status: story_condition_extract_from_project_current
source_mount: ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip
source_refs: 10_CANON/040_LAYER_REFERENCE_REGISTRY_v0010.md
created_at: 2026-06-25
updated_at: 2026-06-25

## current keys
- surfaceAxis: 各話readyの前景・入口・初動担当に従う。
- pressureAxis: 各場面の受け手・線引き手・反応差に従う。
- narrationDestination: 生活 → 混線 → 順番 → 生活着地。
- leakAxis: 内面は必要最小限。反応差、手元、位置で漏らす。
- irregularFrame: readyに明示がなければ空。
- episodeSupplement: 具体物、手元、位置、通れる幅、受け手の一拍。
- backlogRouting: 未確認情報、神断定、制度説明、次帯設定。
- closingVector: 各話の戻し先・残留点。
- expectedTextEffect: 明るめ、生活着地、物と位置で空気が変わる。

## 禁止
- layer辞書、profile、候補棚を自動刺し込みしない。
- 旧語を未変換のまま渡さない。
- source_role が story_condition でない値を本文条件にしない。

## project_source_refs
```json
[
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "10_CANON/PROJECT_INSTRUCTIONS_COPY_v0007.md",
    "source_lines": "L368-L392",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "layer_common_instruction",
    "item_id": "ONEE-PROJECT-INSTRUCTIONS-LAYER"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "20_DESIGN/061_FILTER_PRESETS_AND_CAPTURE_RULES.txt",
    "source_lines": "L1-L80",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "filter_capture",
    "item_id": "ONEE-DESIGN-FILTER-CAPTURE"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "20_DESIGN/151_FILTER_PRESET_MATRIX_BY_ROLE.txt",
    "source_lines": "L1-L84",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "filter_role_matrix",
    "item_id": "ONEE-DESIGN-FILTER-ROLE-MATRIX"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "20_DESIGN/162_FILTER_CAPTURE_DISTANCE_RULES.txt",
    "source_lines": "L1-L25",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "capture_distance",
    "item_id": "ONEE-DESIGN-CAPTURE-DISTANCE"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "20_DESIGN/159_PACKET_TO_BAND_EXTRACTION_TEMPLATE.txt",
    "source_lines": "L1-L80",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "v2_handoff_template",
    "item_id": "ONEE-DESIGN-PACKET-TO-BAND-EXTRACTION"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "20_DESIGN/160_PREWRITE_CHECKLIST_BY_BAND.txt",
    "source_lines": "L1-L80",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "prewrite_by_band",
    "item_id": "ONEE-DESIGN-PREWRITE-BAND"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "20_DESIGN/161_PREWRITE_CHECKLIST_BY_EP.txt",
    "source_lines": "L1-L80",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "prewrite_by_ep",
    "item_id": "ONEE-DESIGN-PREWRITE-EP"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "10_CANON/040_LAYER_REFERENCE_REGISTRY_v0010.md",
    "source_lines": "L1-L52",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "layer_reference_registry",
    "item_id": "ONEE-REGISTRY-LAYER-REFERENCE-v0010"
  }
]
```
