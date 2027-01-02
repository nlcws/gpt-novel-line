# 年末安定版（2026-12-30）

※ 2027-01-02：Runtime実体・ZIP・検証資料は [公開資材倉庫](https://github.com/nlcws/runtime-public-archive) へ移管。以下の `RUNTIME/`・`RUNTIME_ZIP/` は倉庫内パス。公開サイトのURLと版・SHAは不変。

公開先: [Runtime Public Archive](https://nlcws.github.io/gpt-novel-line/runtime-public-archive/) / [配布索引 JSON](STABLE_RELEASE_20261230.json)。

2026-12-30選定17 ZIPに2027-01-01 TS90 v002.13を追加、計18 ZIPをバイト同一で配布。内部のCANDIDATE・beta・HOLD・RELEASED_RUNTIME_CANON_UNCHANGEDは変更しない。旧公開層のMT00、SP00、EA等の単体ZIPは今回の指定棚になく、履歴・既存配布として保持。独立のIM80/BL90ポータルは今回の更新対象外。

| Runtime / 版 | ZIP | 状態 | SHA-256 |
| --- | --- | --- | --- |
| 設計さん DS90 | [TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001.zip) | 配布選定版・内部候補 | `1fd5b32ccd85c4d203c4cb133c2e8e77016eaf464330ac8753434df0079392f3` |
| 執筆さん PW90 | [TMP_PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009.zip) | 配布選定版・内部beta | `d6031ef2db8e538337781343e9ff6f6db727029dddd7d3f4fafc75197c203143` |
| 修正刃さま TS90 | [TMP_TS90_v002_13_EDITORIAL_WORKBENCH.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_TS90_v002_13_EDITORIAL_WORKBENCH.zip) | 2027-01-01配布追加・RELEASED_RUNTIME_CANON_UNCHANGED（v003未昇格） | `ecd30175a39382ddc0e0e3ed25efdf5e310240774e217826153d29592656e0e1` |
| 野良ちゃん NW22 | [TMP_NW22_v002_6_NLCORE_SHORT_STORY_CANDIDATE_GATE_LOCKED_CLEANED.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_NW22_v002_6_NLCORE_SHORT_STORY_CANDIDATE_GATE_LOCKED_CLEANED.zip) | 配布選定版 | `447127e647b93a7e073e12b0412ab4187d47469449b028c8c2b6d92a1a07075b` |
| 絵師さん IM80 | [TMP_IM80_v013_IMAGE_RUNTIME.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_IM80_v013_IMAGE_RUNTIME.zip) | 本体 | `cb74505e079835af8c168f70166c50b188548d07ce1ff6e03eb660e7c2f7adf6` |
| 司書さん BL90 | [TMP_BL90_v008_RESOURCE_CLIENT_CANDIDATE.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_BL90_v008_RESOURCE_CLIENT_CANDIDATE.zip) | 配布選定版・内部候補 | `3eb3a2e9467b81085ad5fbbe70024b2fa4b7e87d66850f2996d5a718448d63cf` |
| 構成工房 KC90 | [TMP_KC90_RUNTIME_v001.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_KC90_RUNTIME_v001.zip) | FORMAL_RELEASE | `519535438d6e5b709b5c0ead9e28f9bb674bf5ee5fe4ebe4ff3d512b71c07cb0` |
| 掃除屋さん CL10 | [TMP_CL10_v007_OWNED_LIBRARY_ADAPTER_WRAPPED_v001.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_CL10_v007_OWNED_LIBRARY_ADAPTER_WRAPPED_v001.zip) | 内包ZIP・内部候補 | `42f6aaab19b92c71561a6e1bf2d214956c9800856099aceac2b0241c73e2b9e5` |
| Vault Runtime / 豆金庫 | [TMP_VAULT_RUNTIME_v002_CANDIDATE.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_VAULT_RUNTIME_v002_CANDIDATE.zip) | 独立・内部候補 | `b186773b07459873e07f19ba9f9b1fb1e699b715b765dc9a7763150605a076a1` |
| 堅牢性監査 | [TMP_ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip) | 同一版 | `e8dc7e72431d80a64ce9dd31b75c025f8c1d075febf9aa428427dd69716ab262` |
| DS90 / BL90 初期施工入力 | [TMP_DS90_BL90_ZERO_START_ASSEMBLY_INPUT_v002.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_DS90_BL90_ZERO_START_ASSEMBLY_INPUT_v002.zip) | 初期施工入力・完成マウントではない・BL90 G HOLD | `1327d965a7f4794c47f362250e27ad694b09efceec251d73eb7b99e7480f21c8` |
| IM80 ZERO START SET | [TMP_IM80_ZERO_START_SET_v002.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_IM80_ZERO_START_SET_v002.zip) | 初期施工セット | `f74baea7df8e04cf17429936045aea26bb00bff5643eb1fee7cbc21ff5c04534` |
| IM80 外部正本テンプレート | [TMP_IM80_CANON_TEMPLATE_STANDARD_v002.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_IM80_CANON_TEMPLATE_STANDARD_v002.zip) | 独立テンプレート | `45d17ccbe0d6a21c38c2a296d693765135793b20fcba55f45e5ca46958dc45dd` |
| DS90 公開文書パッチ | [TMP_DS90_PUBLIC_WRITING_PATCH_v004.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_DS90_PUBLIC_WRITING_PATCH_v004.zip) | パッチ・本体ではない | `2ac1017c78f22fc0c6d5bb0f37cbfe95be9184acebdeee5e3e14ba4ce9f9a32a` |
| TALES インポート変換 | [TMP_TALES_IMPORT_RUNTIME_v001.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_TALES_IMPORT_RUNTIME_v001.zip) | オフライン変換専用 | `5a5b1a4b4b7c6b154a089c23519810e3885b715b1a71335151e4ad7d865f70c6` |
| Runtime Overlay Foundations | [TMP_CHAT_AI_RUNTIME_OVERLAY_FOUNDATIONS_CHATDROP_v003.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_CHAT_AI_RUNTIME_OVERLAY_FOUNDATIONS_CHATDROP_v003.zip) | 教材 | `6bd900feb7f128c9d53d18b5ba29384797d2c70ad9b74a90ea0992adc7155d5f` |
| Runtime Overlay LOOP DRILL | [TMP_CHAT_AI_RUNTIME_OVERLAY_LOOP_DRILL_v001.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_CHAT_AI_RUNTIME_OVERLAY_LOOP_DRILL_v001.zip) | 教材 | `4bce748eae303edbea3ce28e9d2addda99799e1dda84ccc2d69b999e0c8aa634` |
| Runtime Overlay FAILURE LAB | [TMP_CHAT_AI_RUNTIME_OVERLAY_FAILURE_LAB_v001.zip](https://github.com/nlcws/runtime-public-archive/blob/main/RUNTIME_ZIP/TMP_CHAT_AI_RUNTIME_OVERLAY_FAILURE_LAB_v001.zip) | 教材 | `434a5ae39446d6026aa4dd41a001101a82fb1e8683f51d8aba712fc0ee48adb3` |

展開資料: [RUNTIME/0000_20261230](https://github.com/nlcws/runtime-public-archive/tree/main/RUNTIME/0000_20261230/)。内包ZIPは展開せず原本として保持。
