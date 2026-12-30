# ATOMIC CO-LOAD BINDING CONTRACT v004

## Required activation pair

- Runtime family: `DS90`
- Runtime version: **not binding**
- Runtime ZIP SHA256: **not binding**
- Patch identity: `DS90_PUBLIC_WRITING_PATCH_v004`
- Patch key: `DS90.PUBLIC_WRITING.CORE`

Runtimeは版番号やZIP hashではなく、当該activation eventで実読した**family identity + minimum compatibility boundary**で適合判定する。

## Minimum compatibility boundary

Patch適用には少なくとも以下が確認できなければならない。

1. active role / runtime familyがDS90である。
2. user turnをgeneric fallbackより前に扱うTURN_GATE相当の境界がある。
3. fiction/new prose writingをPW90へ渡す専門境界がある。
4. fiction revisionをTS90へ渡す専門境界がある。

版番号は問わない。上記境界が確認できなければ安全側にSTOPする。

## Atomic activation requirement

**RuntimeとPatchは、同じユーザーターン / 同じattachment batchに新規投入されていなければならない。**
`mounted together` と `submitted together` は別物。後から同じmount上に揃ってもactivation条件を満たさない。

### PASS

- Runtime attachment turn/batch == Patch attachment turn/batch == activation turn/batch
- Runtime family == DS90
- minimum compatibility boundary PASS
- Patch identity / PATCH_KEY_ID一致
- 両実体を当該activation event内で実読済み

結果: `PATCH_ACTIVE_ATOMIC_COLOAD`

### INACTIVE / STOP

- Patchだけ -> `PATCH_INACTIVE_ATOMIC_PAIR_REQUIRED`
- Runtimeだけ -> `PATCH_INACTIVE_ATOMIC_PAIR_REQUIRED`
- 投入turn/batch不一致 -> `PATCH_INACTIVE_NONATOMIC_DELIVERY`
- atomic delivery evidenceなし -> `PATCH_INACTIVE_ATOMIC_EVIDENCE_REQUIRED`
- DS90 familyでない -> `STOP_PATCH_BASE_FAMILY_MISMATCH`
- DS90だが互換境界不足 -> `STOP_PATCH_BASE_INCOMPATIBLE`
- 実読できず互換性不明 -> `STOP_PATCH_BASE_UNVERIFIED`
- Patch identity / KEY mismatch -> `STOP_PATCH_IDENTITY_MISMATCH`

## No retroactive activation

過去ターンのartifactを後のartifactと組み合わせてactivationしてはならない。
一度非atomic deliveryになったpairは、そのpairのままでは永久にINACTIVE。
有効化には新しい1ターンでRuntime + Patchを2本とも再投入する。

## Version independence

DS90の版番号・ZIP SHAだけの変更はPatch無効化理由ではない。
互換性判定は常にruntime family + required behavior boundaryで行う。
