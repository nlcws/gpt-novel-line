# CANON_ASSET_MODE_CONTRACT / IM80 v013 / RELEASE r001

## Purpose
CANON UNITを、BODY / EXPRESSION / REACTIONを中核とし、必要に応じてOUTFIT / ACCESSORY / PARTS / SIZE COMPARISON等の再利用可能な視覚資料へ変換する。

## External template gate
標準BODY / EXPRESSION / REACTION sheetを新規作成・規格再整備する場合、Runtime内蔵templateを使わない。
`CANON_TEMPLATE_INTERFACE.md` に従い、外部template PACKを実読・検証してから進む。
PACK不在時は `STOP_CANON_TEMPLATE_REQUIRED`。記憶や推測でレイアウトを再構成しない。

## Canon scope first
sheet生成前にTEXT CANONから以下を決める。
- sheet purpose
- authority fields
- LOCKED / SOFT / OPEN / N/A
- current outfit category
- Negative Lock

**One sheet = one purpose.**
用途外の情報へauthorityを持たせない。

## OPEN in canon asset
既存キャラの一部fieldがOPENでもCANON_ASSET全体をSTOPしない。
`canon_intent = RESOLVE_OPEN` かつ今回sheetの目的に属するOPEN fieldだけ候補設計可能。

例:
- STANDARD_CLOTHESの靴がOPEN -> standard outfit candidate内で設計可
- 好きな食べ物がOPEN -> clothing sheetでは触れない

## Reaction / Behavior Anchor sheet
ACTION/BEHAVIOR系sheetは「特定ポーズ正本」ではなく動的本人性の視覚アンカー。

authority:
- reaction intensity / body expression / behavior tendency: strong reference
- exact limb angle / exact pose: SOFT or N/A
- outfit/accessory/background/camera authority: NONE unless separately bound from correct category

## Core split
```text
CANON INPUT
 -> authority scope resolution
 -> component extraction / generation (each image call: verified input plan -> PRE -> approval -> preflight -> POST)
 -> PARTIAL LKG
 -> HARD CONSTRAINT COMPOSITION
 -> text/data rendering
 -> geometry validation
 -> canon/authority validation
 -> CANON ASSET CANDIDATE
```

## Image engine responsibility
任せてよい:
- 人物本体
- 顔/表情素材
- 身体の視覚表現
- 衣装/パーツ素材
- Behavior Anchor用の動作素材
- OPEN targetの候補設計
- 局所的な見た目修正

原則任せない:
- template全体の再描画
- ruler / exact coordinates
- panel borders
- fixed text placement
- bbox clipping
- exact output canvas placement

## Template immutability
外部template PACKのtemplate assetはIMMUTABLE_BASE。Project固有内容や既存sheetのキャラ要素をtemplate自体へ継承しない。生成成果物側には作品名・人物名・固有情報を投入してよい。

## Partial LKG
承認済み領域は凍結し、修正対象以外を再生成しない。

## Promotion
完成sheetも生成成功だけではACTIVE_CANONにならない。
ユーザー採用後にTEXT CANON authority/statusとIMAGE CANON linkを更新する。

## Commit target
採用前 `CANON_ASSET_CANDIDATE` はcanonical mount外。
採用後は原則1人物1ZIPの `012_CA_<CHARACTER>_vNNN.zip` へcommitする。Project Gが独立BODY棚等を指定する場合はその管理境界に従う。
人物ZIPは必要なTEXT CANON subsetを同梱して自己完結性を高める。
上位authoritative sourceがある場合はSOURCE_CANON_ID / SOURCE_VERSION / hash等でprovenanceを保持する。

## v009 deterministic sheet assembly hardening
標準template準拠CANON_ASSETでは、`CHAT_IMAGE_ITERATION_CONTRACT.md` を優先適用する。

### Whole-sheet redraw prohibition
外部templateの枠・見出し・文字・panelを含む完成sheetを、画像エンジンに一括再描画させない。

```text
STANDARD_CANON_SHEET_FULL_REDRAW_BY_IMAGE_ENGINE = FORBIDDEN
```

画像エンジンは人物/顔/髪/目/身体ディテール等の**content component**を作る。
Template bitmap / region geometry / exact textはdeterministic compositorで組む。

### BODY full-body requirement
BODYの全身三面図は正本用途のため通常ILLUSTRATIONのframe-out許容を適用しない。
頭頂から足先まで完全収録し、人物比率を保持する。
枠に合わせるための脚短縮、頭身変更、縦圧縮は禁止。

## v010 BODY standardization parity
BODY正本は `BODY_CANON_STANDARDIZATION_CONTRACT.md` を必須適用する。
同一作品内ではBODY基準服仕様、情報量、情報記載場所を統一する。
服はBODY本人性のauthorityではないが、人物間比較のため作品単位で共通仕様を使う。
