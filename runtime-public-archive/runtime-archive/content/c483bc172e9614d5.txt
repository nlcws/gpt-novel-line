# PW90_PROSE_STRUCTURE_POSTTEXT_OBSERVER_LOCK_v004

LOCK_ID: PW90_PROSE_STRUCTURE_POSTTEXT_OBSERVER_LOCK
APPLIES_TO_RUNTIME: pw90-v004.28-nlcore-story-layer-v28-bound
STATUS: ACTIVE_POSTTEXT_GUARD

## Purpose

PW90 が既に持つ prose density / grounding 原則を、本文生成後の実本文から直接観測する。
POSTTEXT の自己申告だけで `thinOutputAuditPassed` を成立させない。

このLOCKは新しい文体プリセットを追加しない。
段落を固定文数へ整形しない。
一文の目標文字数や句点数の目標値を追加しない。
話カード / v28 application の値を書き換えない。

## Runtime observation

POSTTEXT では `output.text` の実本文から、少なくとも以下を観測する。

```text
paragraph_rate_per_1000_chars
short_paragraph_ratio
median_paragraph_chars
isolated_content_line_ratio
narrative_micro_paragraph_ratio
median_sentence_chars
short_sentence_ratio_24
short_sentence_run_max
period_rate_per_1000_chars
long_multi_sentence_paragraph_count
packed_micro_sentence_paragraph_count
packed_micro_sentence_paragraph_ratio
```

## Multi-signal rule

単一の短文、単一の一文段落、単一の空行だけではFAILにしない。
会話主体で縦長になることだけでもFAILにしない。
長い一文や少ない句点を成功条件にもしない。

以下のような複数の異常が本文全体へ同時に反復した場合だけ、
`GROUND_PROSE_THINNESS_OBSERVED` としてSUCCESS候補から外す。

```text
短段落が高密度で反復する
非空行の大半が上下を空行で孤立する
地の文が微小段落へ崩れる
短い完結文の連打が長く続く
段落は長いのに短い完結文を句点で高密度に詰める
複数の長段落で micro-sentence packing が反復する
```

v002で追加した逆方向の失敗監査も維持する。

```text
paragraph fragmentation を避けるためだけに改行を消す
↓
文構造は短文のまま
↓
「。文。文。文。」を一段落へ詰める
```

これは `paragraph repair` ではなく `sentence fragmentation retained inside paragraph` と扱う。

判定値は異常検出用の安全柵であり、目標値ではない。
`period_rate_per_1000_chars` 単独ではFAILにしない。
`median_sentence_chars` 単独でもFAILにしない。

## Repair direction

観測FAIL時の修正は、次を禁止する。

```text
空行だけを消して段落を連結する
句点を機械的に削除する
一文を一定文字数へ伸ばす
一段落を固定文数へ整える
```

必要なのは、同一の意味流・観測・動作が続く箇所で、
読点、接続、従属節、連体修飾などを使って文そのものを再施工すること。
意味が切れる地点では句点を残す。

## Self-report override

runtime observation が thinness を検出した場合、host が

```text
thinOutputAuditPassed: true
genericFlatteningDetected: false
selfRewriteRequired: false
```

と申告していても、その自己申告はSUCCESS根拠にならない。
本文実測を優先して `FAILED_TEXT_QUARANTINE` へ戻す。

## Rewrite responsibility

観測FAIL時はユーザーへ指摘を委ねない。
PW90側で本文を再施工し、同じPOSTTEXT observerを再通過させる。

DENY:
- user_detects_thinness_first
- host_self_report_overrides_observed_text
- fixed_sentence_count_target
- fixed_paragraph_sentence_count
- fixed_sentence_length_target
- period_count_target_as_rhythm
- remove_linebreaks_only_as_repair
- remove_periods_only_as_repair
- mechanical_prose_insertion_every_n_dialogue_turns


## Dialogue continuity guard (v003)

本文全体で、次の施工が反復する場合は会話連続性の異常として扱う。

```text
「発話A」
人物名 + が/は + 言う/答える/続ける等の bare speech tag。
「発話B」
```

中間文が話者を再提示する以外の情報を持たず、同一の思考・説明を分断している場合、
`DIALOGUE_CONTINUITY_BARE_SPEECH_TAG_SPLIT_OBSERVED` としてSUCCESS候補から外す。

単発ではFAILにしない。本文全体へ反復し、dialogue unitに対して一定以上の密度になった場合だけ検出する。
これは「会話タグ禁止」ではない。誰が話したかの識別が必要な場面は許可する。

また、次のように中間文が実際の場面変化を運ぶ場合は対象外。

```text
「そうなんですよー」
司書さんが資料を一枚めくる。「でも……」
```

資料をめくる、位置が変わる、視線が移る、表情が変わる、周囲の状態を観測する等、
実際の scene information があるなら、それはbare speech tagではない。

### Repair direction

DENY:
- detector回避のためだけに架空の仕草を追加する
- すべての会話タグを削除する
- すべての連続発話を機械的に一文へ結合する
- speaker identification が必要な箇所まで消す

同一の発話が意味上連続しているなら、まず引用符内で自然につなぐ。
話者識別が必要なら、発話の前後へ自然に配置する。
動作を挟む場合は、場面に本当に存在する情報だけを書く。


## Short beat independence guard (v004)

短文そのものは禁止しない。
独立した一文・一段落・一拍として置く短い地の文も、強調、転換、余韻、視点移動、時間差、場面変化などの理由があれば許可する。

ただし本文全体で、次の施工が高密度に反復する場合は異常として扱う。

```text
短い地の文。
「その直後の発話」

短い動作文。「その直後の発話」
```

短い地の文が単に感情・反応・話者の動きを一個だけ置き、直後の発話が同じ意味を十分に運んでいる場合、
その地の文を毎回独立した完全文へする必要はない。

本文全体でこの施工が反復し、dialogue unit に対して高密度で、短beat自体も短い状態が続く場合、
`SHORT_BEAT_INDEPENDENCE_OVERUSE_OBSERVED` としてSUCCESS候補から外す。

このguardは「短い地の文を削除せよ」という意味ではない。
修正順は次とする。

```text
1. その短beatは新しい情報を持つか
2. 新情報がないなら削除候補
3. 必要なら前文・後文・発話と同じ意味流の中へ統合できるか
4. 独立させる意味があるなら、その独立を維持する
```

前後文で支えられる短beatは、読点、接続、従属節、連用形、引用との構文結合などで自然に支えてよい。

DENY:
- short_sentence_total_ban
- short_beat_total_deletion
- every_action_must_merge_into_dialogue
- add_more_punctuation_to_fake_support
- add_linebreaks_to_fake_independence
- fixed_minimum_sentence_length
- fixed_minimum_beat_length

単発の短beatではFAILにしない。
本文全体へ反復する施工癖だけを観測対象にする。
