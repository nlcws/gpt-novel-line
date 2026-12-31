# RUNTIME

## 2026-12-30 年末安定版（現行配布）

[年末安定版＋TS90追加18 ZIP・版・SHA-256](../STABLE_RELEASE_20261230.md) / [JSON](../STABLE_RELEASE_20261230.json)。

2026-12-30選定17 ZIPに2027-01-01 TS90 v002.13を追加、計18 ZIPをバイト同一で配布。内部のCANDIDATE・beta・HOLD・RELEASED_RUNTIME_CANON_UNCHANGEDは変更しない。旧公開層のMT00、SP00、EA等の単体ZIPは今回の指定棚になく、履歴・既存配布として保持。独立のIM80/BL90ポータルは今回の更新対象外。

以下は従来の公開案内・過去の配布記録です。『現行』『400番台』の記述は当時の状態であり、現在の優先導線は上の年末安定版です。

---

GPT小説執筆ラインのRuntime展開置き場です。

このディレクトリは、2026-09-01時点でGitHub側へ差し替えた小説制作ライン中心のRuntime束の参照用展開です。

現行のオンライン正本導線は [Runtime Public Shelf](https://runtime-public-archive.harmoniets.chatgpt.site/) を優先してください。GitHub側は公開ミラー兼参照棚です。

## 収録Runtime

| Directory | Role |
| --- | --- |
| `DS90/DS90_v0405_RUNTIME_FINALIZED_v001/` | 設計、条件整理、境界、受け渡し |
| `PW90/PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v004/` | 確定済み材料から本文生成 |
| `TS90/TS90_v001_25_NLCORE_JSON_ROUNDTRIP_BOUNDARY_FINALIZED/` | 修正、検査、JSON往復境界 |
| `NW22/NW22_v002_5_NLCORE_HISTORY_MASTER_REAPPLY_LOCKED/` | 正規ライン外の自由作業 |
| `MT00/MT00_v002_NLCORE_CLEAN_BASELINE_TRANSFER_LOCKED/` | マウント移管、状態引き継ぎ |
| `SP00/SP00_v002_NLCORE_CLEAN_BASELINE_STORY_PACK_LOCKED/` | 話パック切り出し・梱包 |
| `MT00_BOOTSTRAP_EA/MT00_BOOTSTRAP_EA_v001_NLCORE_GPT_PROJECT_FIRST_TRANSFER_BASELINE_LOCKED/` | 新規Project初期配置 |
| `IMAGE_RUNTIME_MINIMAL/IMAGE_RUNTIME_MINIMAL_v005/` | 画像生成Runtime最小セット |
| `IMAGE_RUNTIME_MOUNT_TEMPLATE/IMAGE_RUNTIME_MOUNT_TEMPLATE_v001/` | 画像Runtime用マウントテンプレート |
| `ROBUSTNESS_AUDIT/ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL/` | 堅牢性監査Runtime |

ZIP本体は [`RUNTIME_ZIP/`](../RUNTIME_ZIP/) に置いています。

現行の用途別配布は [RUNTIME_FAMILY_CATALOG.md](../RUNTIME_FAMILY_CATALOG.md) を参照してください。絵師さん / IM80、司書さん / BL90、Vault Runtime / 豆金庫は、GitHubミラーとそれぞれの公開ポータルから参照できます。