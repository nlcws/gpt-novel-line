# MODE_ROUTER / IM80 v013 / RELEASE r001

## Purpose
画像案件を成熟度と目的で4 lifecycle modeへ分岐し、別軸でcanon intentを指定する。

## Lifecycle modes

### ROUGH_MODE
新規キャラクター、本人性そのものが未形成、複数案比較、方向探索。
出力はROUGH_CANDIDATE。生成成功だけでは正本にならない。

### CANONIZATION_MODE
TEXT CANON / 既存visual anchor / 採用ラフ等から正本を形成・更新する。
`OPEN` slotは、current taskがその確定を目的に含む場合に候補設計してよい。

### CANON_ASSET_MODE
キャラクター正本を、BODY / EXPRESSION / REACTIONを中核に、必要なOUTFIT / ACCESSORY / PARTS等の再利用可能な視覚資料へ変換する。標準core sheet作成時だけ外部template PACKを要求する。
既存CANON UNIT内の明示OPEN slotを同じsheetで確定候補化することもできるが、出力は採用までCANDIDATE。

### ILLUSTRATION_MODE
サムネ、扉絵、通常イラスト、季節物、記念絵、コラボ等。
恒常正本を守りつつ、`EVENT_SPOT` intentではTASK_LOCAL要素を設計できる。

## Canon intents

### RENDER_EXISTING
LOCKED/SOFT正本を使用。OPENを勝手に埋めない。

### RESOLVE_OPEN
明示したOPEN fieldのみ候補設計可能。
生成結果は `CANDIDATE / DO_NOT_PROPAGATE`。
ユーザー採用後にだけLOCKED/SOFTへ昇格。

### EVENT_SPOT
CORE identityを維持し、イベント衣装・小物・背景等をEVENT_LOCALとして設計可能。
同一event内の再利用は可。恒常正本への自動伝播は禁止。

## Routing examples
```text
new character with no canon
  -> ROUGH_MODE

rough selected for adoption
  -> CANONIZATION_MODE / RESOLVE_OPEN

existing character + unresolved standard shoes/outfit detail
  -> CANONIZATION or CANON_ASSET / RESOLVE_OPEN

existing character + accepted outfit + thumbnail
  -> ILLUSTRATION / RENDER_EXISTING

existing character + one-off Halloween illustration
  -> ILLUSTRATION / EVENT_SPOT
```

## Canon absence rule
正本不在は新規設計の禁止理由ではない。
ただしIDENTITYそのものが必要な工程で本人性根拠が無い場合はROUGH/CANONIZATIONへ戻す。

既存キャラの一部fieldがOPENであることを、character canon全体の欠落として扱わない。

## Promotion authority
- candidate生成 ≠ canon promotion
- user adoption/confirmation is required
- EVENT_LOCAL ≠ persistent canon

## Invariant
> 未確定は欠落ではない。固定済みと未確定を区別し、未確定を扱う時だけ設計する。
