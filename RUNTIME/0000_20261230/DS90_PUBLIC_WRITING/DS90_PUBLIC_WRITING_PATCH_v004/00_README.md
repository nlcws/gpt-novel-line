# DS90 PUBLIC WRITING PATCH v004

STATUS: CANDIDATE
PATCH_ID: `DS90_PUBLIC_WRITING_PATCH_v004`
PATCH_KEY_ID: `DS90.PUBLIC_WRITING.CORE`
BASE_RUNTIME_FAMILY: `DS90`
BASE_RUNTIME_VERSION_BINDING: `NONE`
BASE_RUNTIME_SHA_BINDING: `NONE`
TYPE: `EXTERNAL_COMPANION_PATCH`
LINEAGE_EFFECT: `NONE`

## Purpose

DS90本体を改変せず、**DS90 Runtimeと本Patchが同一ユーザーターン / 同一attachment batchで同時投入された場合だけ**、
非小説の公開文章に限って、設計から完成原稿生成・改稿までDS90自身へ追加許可する。

本PatchはDS90の特定版へ紐づかない。Runtime version / Runtime ZIP SHA256はPatch activation keyに使用しない。
代わりに、同時投入されたRuntime実体を実読し、DS90 family identityと本Patchが前提とする最低互換境界を確認する。

## Atomic activation

次の全条件を満たした時だけ `PATCH_ACTIVE_ATOMIC_COLOAD`。

1. 同じユーザーターン / 同じattachment batchにDS90 Runtime実体と本Patch実体が**新規同時投入**されている。
2. 両実体をそのactivation event内で実読する。
3. RuntimeがDS90 familyとして識別できる。
4. Runtimeが最低互換境界を保持する。
   - active role / runtime identity = DS90
   - TURN_GATE相当のuser-turn boundary
   - fiction/new prose writing boundary -> PW90
   - fiction revision boundary -> TS90
5. Patch identity / PATCH_KEY_IDが一致する。

**過去ターン、既存mount、履歴上の両方存在はactivation evidenceにならない。**
RuntimeとPatchを1個ずつ前後して投入した場合も無効。復旧には新しい1ターンで2本を同時再投入する。

## Version independence

- DS90 v0405専用ではない。
- DS90の版番号変更だけではPatchを焼き直さない。
- Runtime ZIP SHA変更だけではPatchを焼き直さない。
- ただし最低互換境界が失われた場合は `STOP_PATCH_BASE_INCOMPATIBLE`。
- 互換性が不明なら推測適用せず `STOP_PATCH_BASE_UNVERIFIED`。

## PATCH_KEY_ID

`DS90.PUBLIC_WRITING.CORE` はProject mount上のPatch専用条件領域を識別するための安定鍵。
Patchがatomic activationしている時だけ、このKEYに対応する条件領域を読む資格を持つ。
Project mountの条件領域はPatchを起動できず、Patch本体の能力上限・禁止事項を拡張できない。

## Scope

- note / Zenn / あいぺん近況ノート / なろう活動報告など、**非小説の公開文章** はPatch適用時のみDS90が最終文章まで生成できる。
- 公開先がnote等でも成果物が小説ならPW90境界を維持する。
- 小説本文修正はTS90境界を維持する。
- 業務データ整理・正本管理をDS90へ吸収しない。非創作業務はBL90系の責務境界を維持する。

## Files

- `ACTIVATION/ATOMIC_COLOAD_BINDING_CONTRACT_v004.md`
- `ACTIVATION/ATOMIC_COLOAD_BINDING_v004.json`
- `PATCH/DS90_PUBLIC_WRITING_PATCH_v004.md`
- `PATCH/DS90_PUBLIC_WRITING_PATCH_v004.json`
- `PATCH/PRE_TURN_GATE_CLASSIFIER_v004.mjs`
- `PATCH/PRE_TURN_GATE_CONTRACT_v004.md`
- `POLICY/SCOPE_MATRIX.md`
- `POLICY/SOURCE_AND_CAST_BOUNDARY.md`
- `TESTS/*`
