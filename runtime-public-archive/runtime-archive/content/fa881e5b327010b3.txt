# DS90 v0406 1話施工単位の拡張規約

STATUS: ACTIVE / RUNTIME GENERIC STANDARD
APPLICABILITY: 新規作品の単話設計。既存作品は明示移行まで非破壊。
AUTHORITY: 制作工程規約。作品正本の設定を生成・上書きしない。

## 改修目的

1. 上位骨から「小さな事件を1話ずつ」に刻まない。人物の選択が相手・生活・制度・物理空間へ及び、その反作用と出口まで含めて**一話の施工単位**として割り出す。
2. 場面数やカード字数を増やすこと自体を成功としない。各場面を入口→摩擦→選択→影響→出口→次への手渡しで固有化する。
3. 本筋・生活・人物関係・社会制度など、話の内部で働く因果レーンを個別に組み、干渉点を明記する。副筋や登場人数を一律に強制しない。
4. 人物の身体／視覚アンカー／仕事／暮らし、世界の距離／地形／物流／時間／権限を、その作品で有効なら具体化し、scene.physicalContextと人物の選択へ作用させる。現実の法令・工学の妥当性を検証したと偽らない。
5. 設計資源は原則全部活かす。ただし本文へ全部書くことではない。`ON_PAGE`／`OFF_PAGE_CAUSAL`／`DEFERRED_ACTIVE`で、現時点での使われ方と効力を記録する。余剰は廃棄枠ではない。
6. 長編ラインの設計内供給評価は v0445 の規約に従う。場面数・本文字数の固定条件を設けず、評価数値を下流へ開示しない。
7. 時間・距離・物理・人物の行動と、全話の入口／出口を通して監査する。STOPは正本不足・不整合・施工要素の未記入に限定する。検証していない品質のPASSを付けない。
8. 設計から執筆へ渡すZIPは、本文素材と制約・参照・凍結状態が自足する話パックとする。SP00 canonical形式は高再現性工程であり、PW90が受け取れるZIPの唯一形式ではない。
9. 執筆・文芸編集の裁量は各担当が持つ。設計は本人の表現や文体の具体文まで固定しない。

## 実装境界

- `CARD`: `designGeneration=NEW` または明示opt-in時、`constructionUnit.standard=v0406` を要求して構造検査する。新規作業の札へこの印を付け忘れない。
- `EPISODE_PACK`: 新規なら全話へ同一基準を適用し、話間の出口と入口、最終話とシリーズ終点の整合を確認する。
- 旧カードは自動移行しない。未指定カードへ一律STOPをかけない。
- 文字量比率は監視用数値でありPASSの前提としない。実際の本文成立はPW90/TS90で別途検証する。

## 施工用構造

`parentArc, episodeQuestion, divisionReason, episodeClosure, entryState, exitState, capacityBasis, threads[], scenes[], worldConstraints[], characterConstraints[], layerBindings[], carryoverConditions[], materialScopeIds[], materialUse[]`。

scene: `id, entry, friction, choice, consequence, exit, nextTransfer, physicalContext, heatDirection, threadIds[]`。
thread: `id, entryPressure, actorChoice, affectedParty, consequence, exitPressure, sceneIds[]`。
materialUse: `id, use, effectEvidence`。

検査は**存在・ID参照・接続・使用台帳**の範囲。意味の良し悪しや実話の成立を機械認定しない。
