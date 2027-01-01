# RESIDENT_ASSET_CONTRACT / IM80 v013 / RELEASE r001

## Purpose
Runtime常駐資産の境界を定義する。

## Canon template policy
キャラクター正本sheetの画像template実体はRuntimeへ常駐させない。
BODY / EXPRESSION / REACTIONの標準templateは外部PACKとして必要時のみ投入する。
詳細は `CANON_TEMPLATE_INTERFACE.md`。

## Runtime may retain
- contracts
- schemas
- semantic rules
- lightweight metadata
- validation logic

## Runtime must not retain as resident canon-template assets
- BODY sheet bitmap
- EXPRESSION sheet bitmap
- REACTION sheet bitmap
- project-specific sheet bitmap
- character identity image

## Reason
- normal illustration does not need canon-sheet templates
- template version can advance independently from Runtime
- Runtime package stays light
- project-specific identity cannot leak into a generic resident template

## Invariant
> NO CHARACTER CANON TEMPLATE BITMAP IS REQUIRED TO BOOT OR TO RUN NORMAL ILLUSTRATION.
