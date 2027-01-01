# TS90 v002.12 | 最大到達値・編集責務・正本境界 (候補)

## 立場
設計目標は作品の成立条件であり、**表現手法の天井ではない**。DS90が指定した物語事実、人物の経歴、物理・因果の確定事項、ロックは無断改変しない。一方、感情を三場面で描くか一場面へ凝縮するか、会話へ移すか、逆に展開するかは、TS90が文学的利得・損失を判断できる。実際に正本そのものを変えないと成立しないなら、その影響と理由を記録して設計返却。手法を変えないKEEPも同じ独立判断。

本契約は汎用で、作品・人物・文体を埋め込まない。ホストが小説を理解して判断し、JSは本文ハッシュ、実在する出典・アンカー、変更履歴、宣言の矛盾だけを検証する。文学の優劣や設計文書の意味は機械認定できない。

## 有効化
v002.12の全 `FINAL_EDIT` は `literaryAutonomyPolicy: REQUIRED` を強制する。`OFF` は認めない。旧v002.10/v002.11セッションをv002.12へ再生移行しない。`FINAL_EDIT`以外はOFF。

## 最終判断に追加する証拠 `literaryAutonomy`
`INDEPENDENT_REVIEW_BOUNDARY` の `EDITOR_FINAL_JUDGMENT`出力に以下を加える。事前の全工程（情報源読了、正本条件、goalCoverage、issue resolution、loss check、外部レイヤー）が省略可能になるわけではない。

```json
{
  "baselineSha":"元稿SHA256", "bodySha":"最終本文SHA256", "sourceScope":"EXTERNAL",
  "selectedMethod":"LOCAL", "reason":"作品固有の文学的判断", "readerGain":"得る読み味", "acceptedCost":"引き受ける損失",
  "actual":{"start":0,"end":4,"quote":"本文冒頭4文字"},
  "alternatives":[
    {"method":"KEEP","evidenceLevel":"REASONED_UNTESTED","potentialGain":"残る利益","riskOrLoss":"残る欠点","decisionReason":"採否理由","actual":{"start":0,"end":4,"quote":"本文冒頭4文字"}},
    {"method":"LOCAL","evidenceLevel":"REASONED_UNTESTED","potentialGain":"利益","riskOrLoss":"代償","decisionReason":"採否理由","actual":{"start":0,"end":4,"quote":"本文冒頭4文字"}},
    {"method":"RECOMPOSE","evidenceLevel":"REASONED_UNTESTED","potentialGain":"利益","riskOrLoss":"代償","decisionReason":"採否理由","actual":{"start":0,"end":4,"quote":"本文冒頭4文字"}}
  ],
  "goalMethods":[{"goalId":"G_CORE","treatment":"RETAIN_MEANS","existingMeans":"元稿の伝達手段","chosenMeans":"編集後の伝達手段","reason":"目的への到達と選択理由","actual":{"start":0,"end":4,"quote":"本文冒頭4文字"}}],
  "canon":{"verdict":"WITHIN_RECEIVED_CANON","reason":"確認した範囲と保護した事実","checkedSources":[{"sourceId":"READY","anchor":{"start":0,"end":10,"quote":"実在する正本本文"}}]}
}
```

数値と例のアンカーは説明用で、実稿にはその本文・資料に合う座標を入れる。`FULL_VARIANT` は実際に全文比較した場合だけ、`EXCERPT_TRIAL` は実験した抜粋がある場合だけ。比較していない案は `REASONED_UNTESTED` と書く。`FULL_VARIANT`は実在の`variantText`と`variantSha`、`EXCERPT_TRIAL`は実在の`trialText`と`trialSha`を必須とする（いずれも本文SHA-256）。存在しない比較案を実試験済みに偽装できないようにする。ただし提出された文章の独立性・質は機械認証できない。比較案を創作したことにしない。

- `selectedMethod`: `KEEP / LOCAL / RECOMPOSE / FULL_REWRITE`。全候補のうちKEEP・LOCAL・RECOMPOSEは必ず比較する。選択候補も比較に含める。不要な改稿を要求しない。
- `maximumValueResponsibility` はFINAL_EDITで必須。最大の到達目標、実際に試した非選択候補、試験結果、最終稿を選んだ理由、引き受けるリスク、判断が誤りと分かる兆候を記録する。challengerはKEEP以外の手法で、`FULL_VARIANT`または`EXCERPT_TRIAL`の実在テキストとSHAを持ち、`alternatives`内の同じ手法・証拠レベル・SHAに一致すること。FULL_VARIANTは`variantBaseSha`を、EXCERPT_TRIALは`trialBase`/`trialBaseSha`/`trialAnchor`を持ち、実在するbaselineまたはcurrent本文へ結び付くこと。机上案だけでは挑戦済みとしない。challengerは採用しなくてもよいが、採否理由は具体的な作品上の利得・損失で説明する。「危険だから」「原文を壊すから」だけを不採用理由にしてはならない。
- `riskTreatment` は `ACCEPTED_AND_EVALUATED` または `REJECTED_FOR_CONCRETE_WORK_LOSS`。単なる低リスク選好を編集理由として通さない。
- `KEEP` は最終本文が元稿と完全一致する場合。途中で比較・復帰を試していても原稿へ戻すのは正当な判断。リフローだけを変えたならLOCAL等とし、表面の違いを隠さない。
- その他の選択は確認済み実編集と実際の差分を必要とする。ただしLOCALで表示だけの変更を行った場合は、検証済みVISUAL_REFLOW単独も許す。`RECOMPOSE / FULL_REWRITE` はMOVE/MERGE/REWRITEの実編集記録が必要。ただしこれだけで作品の品質や大規模な効果を保証しない。
- `goalMethods` は出典のあるdesignGoalsを全件カバーする。`RETAIN_MEANS`と`REPLACE_MEANS`はいずれも選べるが、目標の達成が確認されなければPASSしない。
- `canon.verdict`: 外部正本提示時は `WITHIN_RECEIVED_CANON / DESIGN_RETURN_REQUIRED / UNVERIFIED`。正本候補を少なくとも一つ実際に参照し、変更要なら`changeRequested`と`impact`を記載して**HOLD_DESIGN_RETURN**。未照合ならHOLD。原稿のみでは`NO_EXTERNAL_CANON_VERIFICATION`、参照0件とし、外部正本確認を装わない。
- 文芸的目標・独立判断はホスト申告。ハッシュと文字位置、確認済み元資料、議事・差分を検査しても、「最良の文章」の証明にはならない。Runtimeは挑戦と責務の証拠を要求できるが、モデル能力の上限超越や文学的優越を保証しない。
- 正本変更・正本昇格は一切自動化しない。

本契約を導入しても前工程の設計目標確認が自動的に全読者価値の採点基準になるわけではない。終端で「目的をどう実現したか」と「文学としてなぜその手法を選んだか」を**別々に**答える。結果が不明ならHOLD、比較していない方向を無理に優劣確定しない。
