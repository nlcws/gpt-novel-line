# DESIGN_OBJECTIVE_EDITORIAL_DIRECTOR v001 | TS90 v001.31

## 原則

編集長が守るのは既存文章でも話レイヤーでもなく、設計資料に実在する物語の到達目標と正本の禁止線。執筆済み本文は検証可能な最初の候補であり、話レイヤーは目標を実現するための道具。全文KEEPも大規模再構成も適切であれば正しい。

## SOURCE_PRECHECK: designGoals（FINAL_EDITでは必須）

配列の各要素 `{id,priority:CORE|SUPPORT,source:{sourceId,anchor},objective,readerEffect,successSignal,reason}`。COREを少なくとも一つ。sourceはUSER_LOCK / WORK_PROFILE / WORLD_AXIS / CHARACTER / BAND / READY / V2 / CROSSCHECK / FROZEN。EP_LAYER, PW_BODY, EXECUTION_QUEUEから創作目標を発明しない。完全な出典の本文アンカーが必要。ユーザーからの変更は設計側の明示差し替えで扱い、ホスト解釈だけで設計正本を変えない。

## ISSUE_AND_EFFECT_AUDIT, POST_EDIT_RECHECK: goalCoverage（必須）

各設計目標 `{id,verdict:ACHIEVED|PARTIAL|MISALIGNED|UNVERIFIED,actual,observedReaderEffect,reason,issueIds}`。本文の実際の現れを評価し、未達ならissueのgoalTargetsと双方に紐付ける。記述だけのPASSは不可。改稿を経て未達から達成へ変わる場合には、採用候補の実改稿transactionへのRESOLVED linkageが必要。未達のまま最終化しない。

## POST_EDIT_RECHECK: outcomeComparison（必須）

改稿の前後、基準稿、設計への近さ、代償を分けて述べる。
`{previousSha,baselineSha,candidateSha,againstPrevious,againstBaseline,designGain,costs,preservedStrengths,reason,before,after,goalIds,alternatives:[{strategy,tradeoff}]}`。

比較判定は `IMPROVED|NECESSARY_EQUIVALENT|DEGRADED|UNVERIFIED`。全体としての比較が未確認・悪化なら確定しない。一方、声・熱・余韻・読者推測等の個別の損失は、具体的に記録し、より大きな文学的利得との交換として引き受けることができる。リスクの存在だけを理由にrollbackしない。因果・連続性・正本事実の破壊や、実証された全体劣化はrollback/返却対象。これは採点機でも自動文章作成器でもない。良し悪しはホストの文章判断による証言であり、数字化や作者不明保証をしない。比較判定は最終の独立読者審査の代替にならない。

## 編集長運用

1. 設計の目標、禁止線、優先度を読み、本文で既に成立している良い場面も発見する。
2. 全文を結果として扱い、シーン配置・因果・会話・描写・レイヤーの有効性を目的に照らして査定する。
3. 変更案とKEEP案を比較し、最も設計目的を自然に達成する方向で実際の本文を書き換える。
4. 編集後は元稿と直前稿の両方へ戻って利益・コスト・新矛盾を確認。全体として悪化した場合は戻す。個別の文学的損失は、明示的に引き受けてより強い結果を得る選択を許す。
5. 文章力の保証は機械PASSに含めない。合意を迫らずHOLD/設計差戻しを使う。

## 話レイヤーは道具であり、聖典ではない

選択済み話レイヤーでも、本文と設計目標の照合により適用が有害または不適当であれば、編集長が**話単位の編集戦略として** `layerCoverage.verdict: SUPERSEDED` を選択できる。`strategyAlternative`、`costAvoided`、`goalIds`、`reason`、実本文`actual`を必須とし、参照する設計目標は全て `ACHIEVED` でなければならない。対応するEP_LAYER由来の `PROSE_EFFECT` requirement は `REPLACED_WITH_GOAL_STRATEGY` として原記録を保全する。これは設計正本・話レイヤーv28のソースを変更するものではない。正本の物語条件・禁止線には一切適用できない。

**単なる未適用はSUPERSEDEDではない。** `UNDERAPPLIED / OVERAPPLIED / DRIFT` は引き続き問題として編集へ送る。実改稿後に戦略を変更した場合は候補編集transactionの存在を要求する。ホストの芸術的判断の真偽は機械では認証できない。

## v001.32 Editorial final authority (addendum)

A final responsible editor may enter `EDITOR_FINAL_JUDGMENT` with an explicit PASS/HOLD and body-bound reasoning. This is never an independently verified literature PASS. Reject when remaining detected contradictions or character/design drift exist. The host must assess whether the novel truly works in the selected episode's design context; layer adherence is a tool, not the goal.
