# CANON TEMPLATE INTERFACE / IM80 v013 / RELEASE r001

## Purpose
キャラクター正本シート用テンプレート実体をRuntimeへ常駐させず、必要な時だけ外部PACKとして投入する。
Runtimeはテンプレートの使い方・要求条件だけを保持する。

## Runtime resident policy
IM80 Runtime本体にはBODY / EXPRESSION / REACTION等のテンプレート画像を同梱しない。
テンプレートはRuntimeのidentity sourceでもstyle sourceでもない。

## When template PACK is required
以下を新規作成またはテンプレート規格で再整備する場合、外部CANON TEMPLATE PACKを要求する。
- BODY canon sheet
- EXPRESSION canon sheet
- REACTION / BODY LANGUAGE canon sheet
- 同PACKで定義された拡張sheetを、規格準拠で作成する場合

既存の採用済み正本を使った通常ILLUSTRATION、EDIT、EVENT_SPOT、単発絵では不要。
ROUGHそのものにも不要。

## Missing template behavior
規格準拠CANON_ASSET生成を要求されたのに外部template PACKが無い場合:

```text
STOP_CANON_TEMPLATE_REQUIRED
```

ユーザーへtemplate PACKの投入を求める。
似たレイアウトを記憶や推測で再構成しない。
Runtime内の旧resident assetへfallbackしない。

## Required external PACK properties
PACK versionはRuntime versionと独立する。
少なくとも次を確認する。
- project_scope = GENERIC または同等
- work_specific_values = false または同等
- template / layout asset only
- identity source = false
- style source = false
- template versionが識別可能
- manifest / integrity情報があることを推奨

現行標準のcore role:
- BODY
- EXPRESSION
- REACTION / BODY LANGUAGE

ファイル名そのものではなくrole / metadataを優先して解決する。外部canon pack内のtemplate専用領域も候補にできるが、規格・適用権限・必要geometryを解決できる場合に限る。CANDIDATE表示だけで現行authoring用として採用しない。

## Generation-time injection
Template自体には作品固定値を保存しない。
生成時の成果物へ次を投入してよい。
- WORK TITLE
- CHARACTER NAME
- 個別数値
- 個別特徴
- 作品側ロゴ/表記（current taskが許可する場合）

作品固有内容をTemplate PACKへ逆流させない。

## Template authority
Templateが固定するのは:
- 版面
- panel purpose
- required information classes
- annotation fields
- geometry / placement rules

Templateが固定しないのは:
- 人物本人性
- 作品固有デザイン
- 画風
- 衣装
- アクセサリ
- 表情内容そのもの
- 反応内容そのもの

## Core canon standard
人物の再利用安定性を支える最小画像コアは:
1. BODY
2. EXPRESSION
3. REACTION / BODY LANGUAGE

服・アクセサリは可変拡張。
恒常利用する場合だけcategoryごとに正本化する。
単発の水着、浴衣、買い物服、散歩服等はBODYを基準にTASK_LOCAL設計してよい。

## Outfit / accessory extension
恒常化する場合の代表category:
- STANDARD CLOTHES + STANDARD ACCESSORY
- CASUAL CLOTHES + CASUAL ACCESSORY
- ROOM WEAR + ROOM ACCESSORY

イベント再利用が必要な場合:
- EVENT CLOTHES + EVENT ACCESSORY

一度きりの衣装を正本化することは必須ではない。

## Character package recommendation
採用後は原則 `1 character = 1 ZIP` を推奨する。
人物ZIPは自己完結を優先し、必要なTEXT CANON subsetと画像正本を同梱する。Project Gが共有BODY棚を指定する場合、権限区分と実体への検証可能なBODY_LINK等で参照してよい。

最低コア例:
```text
012_CA_<CHARACTER>_vNNN.zip
  TEXT_CANON
  BODY
  EXPRESSION
  REACTION
  optional OUTFIT / ACCESSORY
  META / MANIFEST
```

人物ZIP metadataには可能なら:
- template_source_id
- template_source_version
- SOURCE_CANON_ID
- SOURCE_VERSION
を保持する。

上位MASTER TEXT CANONが別にある場合、同梱TEXTはprovenance付き派生/同期コピーとして扱い、競合時は上位正本を優先する。

## Runtime invariant
> TEMPLATE IS A TOOLING PACK, NOT A RESIDENT CHARACTER ASSET.

Template更新だけを理由にRuntime本体を版上げしない。

## v009 layout-coordinate / composition interface
Template PACKがJSON等でregion座標を持つ場合、それをlayout authorityとして使用する。
標準CANON_ASSETのPRE_GENERATION_REVIEWでは対象regionと配置方法を明示する。

Templateが要求するregion geometryが解決不能な場合、画像エンジンに似た版面を再描画させず:
`HOLD_TEMPLATE_GEOMETRY_REQUIRED`

### Assembly rule
```text
TEMPLATE BYTES / GEOMETRY : immutable
GENERATED COMPONENT       : visual content only
PLACEMENT                  : deterministic
TEXT                       : deterministic
FIT                        : keep aspect
CLIP/CROP                  : purpose-defined; BODY full body = no crop
```

BODY full-body regionは `HEAD_TOP_TO_FEET_END` を必須とする。

## v010 work-level BODY parity
BODY template利用時は `BODY_CANON_STANDARDIZATION_CONTRACT.md` を適用する。
同一作品・同一BODY正本系列では、required information classesだけでなく**情報量と記載位置**も共通化する。
BODY基準服はtemplate固定値ではなく作品側のshared specificationとして定義し、全人物で同じ仕様を使う。
