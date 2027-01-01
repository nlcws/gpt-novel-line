# 第091話 03_layer current-key binding

item_id: ONEE-081130-091-LAYER
item_name: 第091話 layer
item_type: layer_current_key_binding
role: 現話で使うレイヤー値をcurrent keyへ解決する。レイヤー本体は上書きしない。
canon_status: story_condition_binding
source_file_current: 07_episodes/episode_091/01_ready.md
source_lines_current: L450-L450
source_file_origin: o8/30_WRITER/READY_CARDS/091_writer_ready.md
source_lines_origin: L431-L431
source_project_registry: 10_CANON/040_LAYER_REFERENCE_REGISTRY_v0010.md
source_project_registry_lines: L1-L52
target_process: pack_writer / verifier / correction_blade
target_shelf: 07_episodes/episode_091/03_layer.md
condition_type: layer_binding
created_at: 2026-06-25
updated_at: 2026-06-25
added_reason: v019_14f TAG/PROJECT/LAYER収束基準で、CARD_SOURCEからLAYER_ACTIVATIONへ値単位で解決する。

## 原則
- layer辞書やprofileを自動刺し込みしない。
- 本文へ渡す値はstory_condition根拠を持つものだけ。
- `変奏あり` のような単一値で置かない。何が、どこで、どの文流に効くかへ分ける。
- 各keyの根拠住所は 03_layer_binding_manifest.json を見る。

## current keys

### surfaceAxis
- selected_value: 第091話の表軸はreadyの前景・入口・初動担当に従う。前に出す人: - アマネ
- 結び家側の受け手
- 織帳院の順番を見る人
- condition_id: ONEE-081130-091-LAYER
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L385-L389
- reason: 現話readyの前に出す人・入口を表軸として選択。
- allowed_use: 現話の観測表軸としてのみ使用。人物設定の追加には使わない。
- forbidden_expansion: 新イベント追加, 人物設定追加, 帯固定化

### pressureAxis
- selected_value: 副軸は各場面の受け手・線引き手・反応差から選ぶ。帯固定しない。
- condition_id: ONEE-081130-091-SCENE
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L82-L85
- reason: 場面構成に反応差・線引きが明示されるため。
- allowed_use: 場面ごとの圧と反応差を読むために使用。
- forbidden_expansion: 副軸の自動固定, 便利整理役化

### narrationDestination
- selected_value: 生活 → 混線 → 順番 → 生活着地。近景の物と位置から観測する。
- condition_id: ONEE-081130-091-WORLD-AXISB_world_axis_used.md
- source_lines_current: L1-L42
- reason: プロジェクト側世界軸とready地の文レイヤーの合成ではなく、現行作品核の固定値。
- allowed_use: 地の文の向かう先として使用。
- forbidden_expansion: 原因説明主役化, 制度説明主役化

### leakAxis
- selected_value: 内面は必要最小限。反応差、手元、位置、温度、置き直しの一拍で漏らす。
- condition_id: ONEE-081130-091-LAYER
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L450-L450
- reason: readyの地の文レイヤーとprojectレイヤー方針に一致。
- allowed_use: 心理説明を増やさず反応差で見せる。
- forbidden_expansion: 長い内面説明, 神断定

### irregularFrame
- selected_value: []
- condition_id: ONEE-081130-091-LAYER
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L450-L450
- reason: readyに個別逸脱が明示されない場合は空。
- allowed_use: 今回だけの逸脱がreadyに明示されない場合は空。
- forbidden_expansion: 推測で逸脱追加

### episodeSupplement
- selected_value: 薄くなる場合は具体物・手元・位置・通れる幅・受け手の一拍で補強する。
- condition_id: ONEE-081130-091-HEAT
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L512-L520
- reason: 熱量層の本文量を押し上げる熱源から選択。
- allowed_use: 本文量を説明ではなく生活具体で押す。
- forbidden_expansion: 設定説明で水増し, 本文上限化

### backlogRouting
- selected_value: readyにない人物設定・制度説明・神側断定・次帯設定は後送し本文条件へ入れない。
- condition_id: ONEE-081130-091-FORBID
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L490-L500
- reason: 禁止線とproject STOP線から選択。
- allowed_use: 未確認情報の退避先。
- forbidden_expansion: 本文条件化, 正本昇格

### closingVector
- selected_value: - 雨は戻さず、縁の下だけ乾いたまま残す
- 消し切らない。
- 暗転させない。
- 生活へ戻る絵で閉じる。
- 残す物がある場合は、それが邪魔ではなく生活に馴染む位置へ置かれていること。
- condition_id: ONEE-081130-091-CLOSING
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L400-L406
- reason: readyの収まり・残す灯りから選択。
- allowed_use: 閉じの戻し方向としてのみ使用。
- forbidden_expansion: 暗転, 破滅締め, 感想締め

### expectedTextEffect
- selected_value: 明るめ。物・位置・順番・小物意味変化・中盤の段化・生活着地を残す。
- condition_id: ONEE-081130-091-HEAT
- source_file_current: 07_episodes/episode_091/01_ready.md
- source_lines_current: L512-L520
- reason: 熱量層とproject世界軸から選択。
- allowed_use: 本文で期待する空気変化。
- forbidden_expansion: 重さの笑い消し, 善意嘲笑

## ready側レイヤー原文

### 定義
- 主：客観視寄り。単話本文では近景の物と位置から観測する。
- 副：当該場面で反応差を担う人物。
- 地の文語彙：生活物 / 位置 / 動線 / 温度差寄り。
- 地の文温度：明るめ / 生活着地。
- 地の文観測：近景寄り / 物と位置から観測。
- 内面：必要最小限 / 反応差で見せる。
- 話者札：必要。
- 主語札：必要。
- 地の文接続：主の近くから離れすぎない。
- 主名反復：少なめ。
- 主の動き：生活動線優先。

### 運び
- 向かう方向：生活 → 混線 → 順番 → 生活着地。
- 構文変奏：あり。
- 焦点移動：あり。
- 比喩：控えめ / 生活物ベース。
- 説明量：少なめ〜中。

### 禁止
- 原因説明先行は禁止。
- 便利な一言解決は禁止。
- 外周説明主役化は禁止。
- 善意嘲笑は禁止。
- 重さの笑い消しは禁止。
