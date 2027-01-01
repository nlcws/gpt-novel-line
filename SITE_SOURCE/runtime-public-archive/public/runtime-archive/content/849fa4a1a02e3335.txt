# BODY CANON STANDARDIZATION CONTRACT / IM80 v013 / RELEASE r001

## Purpose
BODY正本を作品内で比較可能・再利用可能な視覚基準として安定させる。
衣服の種類そのものを正本の目的にしない。身体正本として使える状態、作品内の比較可能性、情報量と配置の統一を優先する。

## 1. BODY canon usability requirement
BODY正本は、人物本人の恒常的な身体・本人性を判断できる状態でなければならない。
少なくとも以下を満たす。

- FRONT / SIDE / BACK の全身が同一人物として成立する
- 頭頂から足先まで完全収録
- 同一人物内の三面図で縮尺・骨格比率・年齢感を揃える
- 身長差や体型差をキャラクター固有値として保持し、テンプレート都合で均一化しない
- 股位置・膝位置・脚長・肩幅・胴長・頭身を、枠へ押し込むために書き換えない
- crop / non-uniform scale / anatomy rewrite for fit を禁止する
- 顔の年齢印象を理由に身体まで幼児比率へ変形しない
- BODY以外の衣装・表情・ポーズ・背景・カメラへauthorityを持たせない

## 2. Base wear is non-authority
BODY正本で着用する服は、身体確認を妨げず、正本として再利用可能であれば種類自体は固定しない。
ただし、その服はBODY本人性のauthorityではない。

許容例:
- fitted training wear
- sports base layer
- simple practice wear
- other plain body-readable garments

禁止:
- 衣装デザインをBODY本人性へ混入すること
- 露出や装飾を目的化すること
- キャラクターごとに勝手に別服へ変えること

## 3. Work-level base-wear uniformity
同一作品・同一BODY正本系列では、人物間比較のため**同じBODY基準服仕様**を使用する。

```text
WORK_BODY_BASE_WEAR = one shared specification per work / canon series
```

同じ仕様とは少なくとも以下を含む。
- garment category / cut
- coverage
- sleeve / leg length category
- material impression / fit class
- ornament policy
- base color policy

キャラクター固有の体型差を表現するために服の形を変形してはいけない。
作品を跨ぐ場合は、その作品側で別のBODY基準服仕様を定義してよい。

## 4. Information parity
同一作品のBODY正本は**情報量を統一**する。

全キャラクターで同じrequired fieldsを持つ。
確定していない値は推測で埋めず、`UNCONFIRMED` / `OPEN` / `N/A` を使う。

禁止:
- ある人物だけ項目を増やす
- ある人物だけ説明を省く
- 不明値を見栄えのため補完する
- 生成画像の誤記をTEXT CANONへ逆流させる

## 5. Information placement parity
同一作品のBODY正本は**情報記載場所を統一**する。
外部template PACKのregion geometryをlayout authorityとする。

- 同じfieldは全人物で同じpanel / regionへ置く
- 見出し順・field順を統一する
- panelの用途を人物ごとに入れ替えない
- 作品内でBODY template revisionが変わる場合は、全人物を同revisionへ揃えるかrevision差を明示する

## 6. Template and character separation
```text
TEMPLATE = information architecture / placement authority
CHARACTER CANON = identity / body / semantic authority
WORK BODY BASE WEAR = work-level comparison aid, non-identity authority
```

Templateは人物の体型・服・髪・顔を決めない。
Character canonはtemplate geometryを変えない。

## 7. Generation flow
BODY canon component generation follows:

```text
TEXT + accepted visual authority
 -> PRE_GENERATION_REVIEW
 -> user approval
 -> full-body component generation
 -> POST_GENERATION_REVIEW
 -> other BODY components
 -> deterministic composition into template
 -> text/data rendering from authoritative TEXT CANON
 -> final validation
 -> user acceptance
```

完成template全体を画像エンジンへ自由再描画させない。

## 8. Pre-generation required declarations
BODY component callのPRE_GENERATION_REVIEWでは最低限以下を明示する。

- WORK BODY BASE WEAR specification
- target character BODY identity source
- FRONT / SIDE / BACK coverage
- required_visible_range = HEAD_TOP_TO_FEET_END
- fit_mode = CONTAIN_KEEP_ASPECT
- crop = FORBIDDEN
- non_uniform_scale = FORBIDDEN
- anatomy_rewrite_for_fit = FORBIDDEN
- information template revision

## 9. Promotion gate
人物ごとのBODY画像が良く見えても、作品内の情報量・配置・基準服仕様が揃っていなければ標準BODY正本としてPROMOTEしない。

Promotion requires:
- character identity PASS
- full-body balance PASS
- work-level base-wear parity PASS
- information parity PASS
- placement parity PASS
- user acceptance
## Accepted historical deviations after v008 migration
Already accepted BODY images identified by the current Project authority are frozen as user-approved images. Strict future template/image composition parity applies to future CANON_ASSET generation, not retrospective invalidation of user's explicit adopted sheets. Individual differences are recorded in current BODY registry. Cross-person ruler graphics are not anatomy authority; draw individual naturally proportioned anatomy first and contain to frames without deformation.
