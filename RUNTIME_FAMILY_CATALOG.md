# Runtime Family Catalog

※ 2027-01-02：Runtime実体・ZIP・検証資料は [公開資材倉庫](https://github.com/nlcws/runtime-public-archive) へ移管。以下の `RUNTIME/`・`RUNTIME_ZIP/` は倉庫内パス。公開サイトのURLと版・SHAは不変。

## 2026-12-30 年末安定版（現行配布）

[年末安定版＋TS90追加18 ZIP・版・SHA-256](STABLE_RELEASE_20261230.md) / [JSON](STABLE_RELEASE_20261230.json)。

2026-12-30選定17 ZIPに2027-01-01 TS90 v002.13を追加、計18 ZIPをバイト同一で配布。内部のCANDIDATE・beta・HOLD・RELEASED_RUNTIME_CANON_UNCHANGEDは変更しない。旧公開層のMT00、SP00、EA等の単体ZIPは今回の指定棚になく、履歴・既存配布として保持。独立のIM80/BL90ポータルは今回の更新対象外。

以下は従来の公開案内・過去の配布記録です。『現行』『400番台』の記述は当時の状態であり、現在の優先導線は上の年末安定版です。

---

GPT小説執筆ライン公開棚から参照する、用途別Runtimeの現行導線です。

GitHubは公開資料とRuntime ZIPミラーを置く場所です。絵師さん / IM80、司書さん / BL90、Vault Runtime / 豆金庫の現行配布も、GitHubミラーと公開ポータルURLの両方から参照できます。

## Families

| Family | Runtime | Purpose | Current distribution |
| --- | --- | --- | --- |
| Novel production | GPT小説執筆ライン | 長編小説制作の設計、執筆、修正、状態移管 | https://nlcws.github.io/gpt-novel-line/gpt-novel-line-portal/ |
| Image production | 絵師さん / IM80 | 画像生成・画像正本化の制作Runtime。v013 ZERO STARTでは000_IC / 011_G / 012_CAを分ける | https://nlcws.github.io/gpt-novel-line/ai-image-runtime/ |
| Business operations | 司書さん / BL90 | 業務向けに、既存情報を探し、正式な参照元を確認し、状態を分け、目的に合う形へ整理する非創作Runtime | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/ |
| Shared protection | Vault Runtime / 豆金庫 | 重要な一部を保護し、整合性確認と復旧に使う独立Runtime | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/VAULT_RUNTIME_v002.zip |

## Auxiliary / Toy Runtime

| Runtime | Purpose | Distribution | SHA-256 |
| --- | --- | --- | --- |
| IM80 MINI TOYGOODS v003 | 写真からぬいぐるみ化 / 玩具パッケージ化を行う小型おもちゃRuntime。`PLUSH` / `PACKAGE` の2枝のみ。IM80本体の置換ではない | `RUNTIME_ZIP/IM80_MINI_TOYGOODS_RUNTIME_v003.zip` | `c70de3aebcbc02bbed858215ad441d4e93961bfb4072d4ab3c7e211b39ed6f70` |

## Portal Downloads

| Artifact | URL | SHA-256 |
| --- | --- | --- |
| IM80 ZERO START SET v001 | https://nlcws.github.io/gpt-novel-line/ai-image-runtime/downloads/TMP_IM80_ZERO_START_SET_v001.zip / `RUNTIME_ZIP/TMP_IM80_ZERO_START_SET_v001.zip` | `052fced8ba8c93db58029ad79325cd91a4fded6e135f2e11c2c2a72593245711` |
| IM80 v013 CANDIDATE v005 | https://nlcws.github.io/gpt-novel-line/ai-image-runtime/downloads/TMP_IM80_v013_IMAGE_RUNTIME_CANDIDATE_v005.zip / `RUNTIME_ZIP/TMP_IM80_v013_IMAGE_RUNTIME_CANDIDATE_v005.zip` | `870d9d115a399e60b0529f6b0ce7e40a83443ce664cef3e4a476694cd5408742` |
| 000_IC | https://nlcws.github.io/gpt-novel-line/ai-image-runtime/downloads/000_IC.zip / `RUNTIME_ZIP/000_IC.zip` | `6b2ffa7defeefab8145e3f9b76bc83919424b68143a12d5f0d67ab245a888e02` |
| 011_G v000 | https://nlcws.github.io/gpt-novel-line/ai-image-runtime/downloads/011_G_v000.zip / `RUNTIME_ZIP/011_G_v000.zip` | `b2ebe63869adfd4e00ffaadc4e123f0d06229fc56be6eca6f81f6ed18fd4ad6a` |
| 012_CA v000 | https://nlcws.github.io/gpt-novel-line/ai-image-runtime/downloads/012_CA_v000.zip / `RUNTIME_ZIP/012_CA_v000.zip` | `38453f057246f299a5aa23b24fa90d0d9ae532bea4d03175b36e0b6ed907ca43` |
| BL90 Zero Start v004 | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/BL90_ZERO_START_MOUNT_v004_CANDIDATE.zip / `RUNTIME_ZIP/BL90_ZERO_START_MOUNT_v004_CANDIDATE.zip` | `c5a0577867c8e06f9f97aaf3e532beb5b056185a8c9270adebbec17e784ad08f` |
| BL90 v004 | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/BL90_v004_BUSINESS_LIBRARIAN_RUNTIME_CANDIDATE.zip / `RUNTIME_ZIP/BL90_v004_BUSINESS_LIBRARIAN_RUNTIME_CANDIDATE.zip` | `539da6f2a637f26797b06402a79042ef4eca6803ce9cb4c9f8ddeb4b4d08a945` |
| BL90 Reference Demo v002 | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/BL90_REFERENCE_DEMO_COMPLETE_MOUNT_v002_CANDIDATE.zip / `RUNTIME_ZIP/BL90_REFERENCE_DEMO_COMPLETE_MOUNT_v002_CANDIDATE.zip` | `8dec90dbef480f0d249156a9c90af08c17558f344785fad725943761df1d7c3f` |
| 000_BC | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/000_BC.zip / `RUNTIME_ZIP/000_BC.zip` | `69d515e65892fba7b18cb8fe4e195bb27c90a6234d312ba2e433cb99189ab55a` |
| MT00 v001 for BC transfer | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/MT00_v001_BC_TRANSFER_RUNTIME_CANDIDATE.zip / `RUNTIME_ZIP/MT00_v001_BC_TRANSFER_RUNTIME_CANDIDATE.zip` | `51005d372b00a913ab3967e26ac1e0482b1e674fe455821c536b922417436193` |
| PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003 | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003.json / `RUNTIME_ZIP/PROJECT_MAINTENANCE_AUTHORITY_PROFILE_v003.json` | `4621777013f97a26130f8873d9882dad9b2c8ce558e4ca058ce6614957513688` |
| Vault Runtime v002 | https://nlcws.github.io/gpt-novel-line/business-librarian-runtime/downloads/VAULT_RUNTIME_v002.zip / `RUNTIME_ZIP/VAULT_RUNTIME_v002.zip` | `8ca75055bd321986161a4a8cfbca256d007fcb23d4e63ea936629546de60046b` |

## Boundaries

- BL90 is not a successor to GPT小説執筆ライン.
- BL90 is not a universal automation system.
- BL90 is for non-creative business operations: search, verify, separate states, apply templates, update under explicit authority, and support complete Project transfer.
- 000_BC is the standard control shelf for BL90 Project operation and transfer.
- MT00 / ヌル is required when BL90 Project state must move as a complete mount, not as patch-only or diff-only output.
- Vault Runtime / 豆金庫 is independent. It can protect selected important data, but it is not standard-installed into BL90.
- Vault plus packager-style transport is an extension pattern, not an integrated verified flow unless a future package explicitly proves it.
- Do not treat other project-specific control shelves as 000_BC.
- Do not describe unverified artifacts as verified.
