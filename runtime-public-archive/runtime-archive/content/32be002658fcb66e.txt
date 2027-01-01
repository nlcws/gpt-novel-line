# CANONIZATION_MODE_CONTRACT / IM80 v013 / RELEASE r001

## Purpose
ROUGH_CANDIDATE、上位TEXT CANON、既存visual anchorから、後工程が参照できるCANON UNITを形成・更新する。

## Canon unit
`IMAGE_CHARACTER_DETAIL_CANON_SPEC.md` に従う。
TEXT CANONがfield status / authority scopeを決め、IMAGE CANONが視覚アンカーになる。

## Field status
- `LOCKED`: 確定。変更しない
- `SOFT`: 方向確定。許容差分あり
- `OPEN`: 未確定。current taskで明示された場合のみ候補設計可
- `N/A`: 定義対象外

## Legacy lock mapping
既存lock classはfield statusの補助として維持できる。
- IDENTITY_LOCK
- PHYSICAL_LOCK
- COLOR_LOCK
- BASE_COSTUME_LOCK
- ITEM_LOCK
- RELATION_LOCK

ただし `OPEN_ITEM` は `OPEN` と同義であり、常時STOPではない。

## Evidence
LOCKED/SOFTには根拠を持たせる。
- user explicit
- master/project text canon
- adopted visual candidate
- accepted image canon
- physical canon pack

根拠無しLOCKは禁止。

## OPEN resolution gate
OPENを候補設計してよい条件:
1. `canon_intent = RESOLVE_OPEN`
2. 対象OPEN fieldがレビューに明示されている
3. 周囲のLOCKED/SOFT/Negative Lockが解決済み
4. 他キャラ正本で補完しない
5. output statusがCANDIDATE / DO_NOT_PROPAGATE

未対象OPENは推測で埋めない。

## Promotion gate
```text
candidate_generated != canon_promoted
```
ユーザー採用後にのみACTIVE_CANONへ反映する。
TEXT側status更新とvisual anchor登録を同期する。

## Conflict
複数資料が衝突する場合、TEXT precedenceとauthority scopeで解く。
解けなければHOLD。平均化しない。

## Output
- TEXT CANON field/status update candidate
- canonical visual source candidate(s)
- authority scope
- open item record
- provenance/evidence
- SOURCE_CANON_ID / SOURCE_VERSION when applicable
