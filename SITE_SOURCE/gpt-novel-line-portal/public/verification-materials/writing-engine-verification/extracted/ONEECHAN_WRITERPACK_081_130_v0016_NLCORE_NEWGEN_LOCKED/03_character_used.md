# 03_character_used v0010

item_id: ONEE-081130-v0010-CHARACTER-USED
item_type: character_used
role: このパックでの人物運用固定
canon_status: story_condition_extract_from_project_current_and_ready
source_mount: ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip
source_refs: 10_CANON/PROJECT_INSTRUCTIONS_COPY_v0007.md L275-L292; 20_DESIGN/020_CHARACTER_MASTER_TABLE.txt L1-L80
created_at: 2026-06-25
updated_at: 2026-06-25

## 禁止線
- アマネの善意を悪意化しない。
- ゲンを万能整理機にしない。
- トウカを乱暴な切断機にしない。
- ハルを単なる便利温情装置にしない。

## 運用
各話の `01_ready.md` / `05_frozen.md` に明示された人物のみ前景化する。任意補助要素は使わない場合に未回収扱いにしない。

## project_source_refs
```json
[
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "10_CANON/PROJECT_INSTRUCTIONS_COPY_v0007.md",
    "source_lines": "L275-L292",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "character_guard",
    "item_id": "ONEE-PROJECT-CHARACTER-GUARD"
  },
  {
    "source_mount": "ONEECHAN_MOUNT_081_130_v0011_20260625_PROJECT_SIDE_FULL_CONVERGENCE_LOCKED.zip",
    "source_file": "20_DESIGN/020_CHARACTER_MASTER_TABLE.txt",
    "source_lines": "L1-L80",
    "source_type": "project_mount",
    "canon_status": "project_side_full_convergence_locked",
    "condition_type": "character_master",
    "item_id": "ONEE-DESIGN-CHARACTER-MASTER"
  }
]
```
