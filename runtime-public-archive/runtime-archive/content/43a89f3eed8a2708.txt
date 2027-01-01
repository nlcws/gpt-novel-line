# IMAGE CHARACTER DETAIL CANON SPEC / IM80 v013 / RELEASE r001

## 0. Purpose
画像ライン単独でもキャラクター本人性を維持できる、画像運用向けの最小キャラクター正本仕様。
小説・物語側の人物DBを丸ごと複製しない。

## 1. Canon Unit
キャラクター正本は原則として次の対で扱う。

```text
CHARACTER_CANON_UNIT
  TEXT_CANON   = semantic / authority primary
  IMAGE_CANON  = visual anchor
```

### TEXT_CANON
主正本。次を決める。
- 何が固定か
- 何が変更可能か
- 何が未確定か
- IMAGE_CANONのどの領域へどの権限を与えるか
- 禁止事項
- 上位正本との優先順位

### IMAGE_CANON
視覚アンカー。TEXT_CANONだけでは固定しにくい次を補う。
- 顔の実際の比率
- 髪の量・長さ・シルエット
- 肉付き
- 恒常的プロポーション
- 頭身
- 衣装の丈・見え方・配色バランス
- 動いた時の本人性

IMAGE_CANON単独で画像内の全情報を正本化しない。
POSE / EXPRESSION / BACKGROUND / CAMERA等は、TEXT_CANONが権限を与えない限り正本権限を持たない。

## 2. Required character fields

### Identity
名前、年齢/年齢感、画像上必要な立場・役割。

### Visual Core
顔、髪、目、肌、身長感、体格、肉付き、恒常的プロポーション、頭身、身体シルエット。
瞬間的なポーズは含めない。

### Temperament
画像上の反応へ直接影響する性格の基本軸。
例: 元気/静か、強気/弱気、社交的/人見知り、積極的/控えめ。

### Reaction Pattern
感情が身体・表情へどう出るか。
具体ポーズではなく反応傾向を持つ。

### Behavior Habit
普段の姿勢、手癖、視線、距離、動きの大きさなど、通常時の身体の使い方。

### Preference / Dislike
画像上の反応やイベント選択に必要な範囲だけ保持する。
未定義を推測で補完しない。

### Social Tone
初対面、親しい相手、複数人時などの基本的な対人距離・立ち位置。

### Negative Lock
別人化防止の禁止条件。他キャラ固有記号の混入防止も含む。

### Visual References
BODY / EXPRESSION / REACTION / optional OUTFIT / ACCESSORY等の視覚アンカーへのリンク。
各画像のauthority scopeはTEXT_CANON側で定義する。

### Reaction / Behavior Anchor
動いた時の本人性を示す視覚アンカー。
ポーズ集ではない。

Behavior Anchorが示すもの:
- 反応の強弱
- 感情の身体への出方
- 本人らしい動作傾向
- 姿勢・視線・手癖の温度

Behavior Anchorが固定しないもの:
- 瞬間的な関節角度
- 衣装
- アクセサリ
- 背景
- カメラ
- 特定ポーズそのもの

## 3. Field status
各項目または必要なサブ項目に、以下を付与できる。

### LOCKED
確定済み。原則変更しない。

### SOFT
方向性は確定。本人性を壊さない範囲で表現差分を許容。

### OPEN
未確定。欠落ではない。
正本確定のための候補生成対象にできる。
AIが勝手にLOCKEDへ昇格させてはならない。

### N/A
そのキャラ/用途では定義対象外。参照しない。

## 4. OPEN slot resolution
OPENは生成禁止を意味しない。
以下を全て満たす時、候補設計してよい。

- current taskがそのOPEN項目の確定を目的に含む
- 周囲のLOCKED / SOFT / Negative Lockが解決済み
- 他キャラ正本から補完しない
- 生成結果をCANDIDATEとして扱う
- ユーザー採用前に次の正本へ伝播しない

```text
OPEN -> CANDIDATE -> USER ACCEPTANCE -> LOCKED/SOFT
```

生成成功だけでは昇格しない。

## 5. Source / precedence
小説・物語側に上位人物正本がある場合:

```text
MASTER CHARACTER CANON
  -> IMAGE CHARACTER DETAIL CANON
```

画像側派生正本は少なくとも以下を持つ。
- SOURCE_CANON_ID
- SOURCE_VERSION

競合時に画像側が独自進化しない。
上位正本のLOCKED事実が優先する。

画像単独プロジェクトではIMAGE CHARACTER DETAIL CANON自身をMASTERとしてよい。

## 6. Current State separation
恒常特性と場面状態を混ぜない。

CHARACTER DETAIL CANON:
- 通常この人物がどういう人物か

TASK / SCENE / EVENT / CURRENT STATE:
- 今だけ落ち込んでいる
- 疲労
- 負傷
- 機嫌
- 一時的な関係変化
- イベント限定衣装/状態

一時状態を恒常正本へ自動昇格させない。

## 7. Standard visual core
標準化された人物画像正本の最小コアは次の3種。

### BODY
本人そのものの視覚基準。
顔、髪、目、体格、恒常プロポーション、年齢感、身長感、安定した身体特徴を扱う。
衣装・アクセサリ・表情カタログ・瞬間ポーズをauthority化しない。

### EXPRESSION
顔の感情レンジ。
目・眉・口・頬等の変化を扱い、身体全体の反応量は固定しない。

### REACTION / BODY LANGUAGE
感情・気質が身体全体へどう出るか、反応の振幅と上限を扱う。
特定ポーズの正本ではない。

この3種の標準sheet作成時は `CANON_TEMPLATE_INTERFACE.md` の外部template PACKを使用する。
Template実体をRuntimeへ常駐させない。

服・アクセサリは可変拡張であり、単発利用では正本化を必須としない。

## 8. Static / dynamic / moment split

### Static identity
BODY / Visual Core; reusable OUTFIT / ACCESSORY only when explicitly canonized
「どう見える人物か」を固定する。

### Dynamic identity
Temperament / Reaction Pattern / Behavior Habit / Behavior Anchor
「動いた時にどういう人物に見えるか」を固定する。

### Moment
POSE / ACTION / CAMERA / COMPOSITION / SCENE ACTION
TASK側。原則として正本化しない。

身体の肉付き・恒常プロポーションは正本。
瞬間的な骨格配置は正本ではない。

## 9. Outfit / accessory scope
衣装とアクセサリは分離し、必要なカテゴリだけ正本化する。
代表カテゴリ:
- STANDARD CLOTHES + STANDARD ACCESSORY
- CASUAL CLOTHES + CASUAL ACCESSORY
- ROOM WEAR + ROOM ACCESSORY
- EVENT CLOTHES + EVENT ACCESSORY

1 callでは指定されたカテゴリだけをauthorityとして有効化する。
Expression / Reaction sheetから衣装・アクセサリを継承しない。
単発衣装・アクセサリはTASK_LOCALとして新規設計可能で、正本作成は必須ではない。

## 10. Character package / event / spot
採用済み人物正本は原則 `1 character = 1 ZIP` を推奨する。
人物ZIPには必要なTEXT CANON subsetとBODY / EXPRESSION / REACTIONを同梱（現行Gが指定する共有BODYは有効なリンクでも可）し、服・アクセサリは必要なものだけ追加する。
上位MASTER TEXT CANONが存在する場合はSOURCE_CANON_ID / SOURCE_VERSIONを保持する。

季節物、記念絵、コラボ、単発企画はILLUSTRATION内のTASK_LOCALとして扱える。

- CORE identity: 維持
- event costume/props/background: EVENT_LOCALとして新規設計可
- 同一イベント内の再利用: 可
- 恒常正本への自動伝播: 禁止

イベント内の設定を恒常正本へ昇格する場合は別途CANONIZATIONとユーザー採用を通す。

## 11. Candidate propagation guard
採用前画像は正本ではない。

推奨状態:
- CANDIDATE
- REVIEW_PENDING
- DO_NOT_PROPAGATE

採用後にのみACCEPTED / LOCKEDへ昇格できる。

## 12. Canon authority summary
- TEXT_CANONが意味・状態・権限を決める。
- IMAGE_CANONが指定された視覚情報を固定する。
- Behavior Anchorは動的本人性の視覚アンカー。
- POSEはTASK自由。
- OPENは未確定であり、設計可能なslotになりうる。
- CURRENT STATEは恒常正本と分離する。
- 上位正本がある場合、画像側は独自進化しない。

## 13. v010 BODY canon work-level parity
BODY正本は `BODY_CANON_STANDARDIZATION_CONTRACT.md` に従う。
同一作品ではBODY確認用の基準服仕様を共有し、情報量・field構成・情報記載場所を統一する。
基準服は人物本人性のauthorityではない。
未確認fieldは推測せず `UNCONFIRMED / OPEN / N/A` を保持する。
