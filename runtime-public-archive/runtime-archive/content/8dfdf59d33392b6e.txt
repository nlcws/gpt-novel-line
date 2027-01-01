# TS90_CONVERGED_FINAL_EDITOR_CONTRACT_v001

この契約が新版の統括編集入口を定義する。legacyのA/B/C段階拘束は明示legacy操作にだけ適用する。3 RootおよびNW22は独立。DS/PWの出力は資料でありTS90への無条件の命令ではない。既存本文以外の物語の新規生成・設計変更は許可しない。

## ホスト共通封筒

pendingActionと同じschema/runtimeVersion/sessionId/episodeId/actionId/actionType/inputShaを返す。
`outputSha`は共通serializerで求めた `digest(output)`。JSON以外、循環、特殊値、深さ等の予算超過はSTOP。前回actionの再使用・別セッション・別話・SHA不一致はSTOP。時刻は成功権限に使わない。
検証失敗の戻り値もイベントとして記録して再生可能なSTOPにする。入力JSON自体を構成できない場合はセッションのないSTOP。

## アンカーと資料

`{start,end,quote}` はJavaScript UTF-16 code-unitの半開区間。quoteは実体の同区間に完全一致。改行を無断で正規化しない。読了申告の区間も同単位。UTF-8 SHAは元バイトから算出する。
資料参照は `{sourceId,anchor}`。source statusだけ、ファイル名だけ、単語の存在だけでは効果や読了を認証しない。
事実の型付き抽出claim `{key,value,anchor}` が複数正本で矛盾すればSTOP_CONFLICT。散文中の意味矛盾の検出はホストが全文読解しissueとして返す。正本間の衝突を上位資料の勝手な改変で解消しない。

## 各host actionのoutput（基礎スキーマ）

現行追加フィールド・条件・追加actionは pendingAction と個別契約に従う。受領範囲は OPTIONAL_SOURCE_INTAKE、v28既定ONは TS90_V28_DEFAULT_ON、第二次校正既定は NEW_FINAL_EDIT_DEFAULT_CONVERGENCE、最終判断は LITERARY_AUTONOMY_DECISION / MODEL_FIRST_EDITORIAL_DIRECTOR_CHARTER / FINAL_EDITOR_COMPLETION_POLICY を優先する。下表はこれらを省略する根拠ではない。

| action | 必須出力 |
|---|---|
| CONSULT | answer。本文・editsを出さない。 |
| SOURCE_PRECHECK | bodySha/bodyRead:true、全実体資料reads `{sourceId,sha256,start:0,end:全文長,status:HOST_ATTESTED_READ,note}`、conflicts配列、requirements配列。layer使用時はv28ReadSha。conflictはleft/right資料アンカーとreason。 |
| WHOLE_TEXT_SCENE_MAP | bodySha、scenes。先頭0〜末尾lengthまで連続して覆う。scene_id/anchor/event/causality/role/characters/pressure/layers/bridge/aftertaste。場面境界・機能の読解はホスト。コードが全文区間と選択layerを照合。 |
| ISSUE_AND_EFFECT_AUDIT | 下記「全文監査」。decision KEEP/EDIT/DESIGN_RETURN/HOLD。EDIT時plan `{issueIds,reason}`。 |
| EDIT_PATCH | baseSha/body/bodySha、edits配列。下記「編集」。 |
| POST_EDIT_RECHECK | 全文監査＋新しい全文scenes＋候補全editのeditChecks。変更があれば全文監査を必ず再実行。 |
| TITLE_DECISION | bodySha/selectedTitle/reason、candidates `{title,reason,newFact:false,actual:本文アンカー}`。固定題を優先。本文改稿なし。 |
| VISUAL_REFLOW | baseSha/body/bodySha。本文の改行と独立した＊区切り行だけ変更可。スペース・タブ・句読点・語句の変更は不可。 |
| INDEPENDENT_REVIEW_BOUNDARY | bodySha、mode UNTESTED/SELF_RECHECK/INDEPENDENT_REVIEW/EDITOR_FINAL_JUDGMENT。FINAL_EDITの最終PASSは現行の文芸判断・literaryAutonomy・challenger・責任記録が必要。自己再検査はreason/actual。独立評価は異なるreviewerId、blind(bool)、reviewText、reviewSha。reviewTextは同bodySha/reviewerId/blind/verdict(PASS/HOLD/FAIL)/reason/actualを持つJSON。本人性や実際の独立性は未認証。 |
| FINAL_TERMINAL_AUDIT | exact bodySha/artifactSha/reportSha、residue:[]、nextAction、受領済みcoreToKeepに等しいpreservedCore。 |

## 全文監査

`bodySha / issues / sourceCoverage / conditionCoverage / layerCoverage / bodyFacts / checks / decision`。

SOURCE_PRECHECKで各権限資料から全必須条件をrequirements `{id,source,expectedEffect}` として抽出する。コードは各提示権限資料に抽出条件が存在することと実在アンカーを確認し、その条件集合を凍結する。抽出漏れの意味的検出はホストの責務。conditionCoverageは凍結集合全件に一致し、id/expectedEffect/actual/observedEffect/verdict SATISFIED/MISSING/CONFLICT/NOT_VERIFIABLE。未実現の必須効果はMISSINGとして記録しKEEPで閉じない。

issue必須: issue_id/episode_id/scene_ids/source/baseline_anchor/final_anchor/expected_effect/observed_effect/issue_type/severity/operation/edit_ids/deletion_cost/regression_check/review_status/disposition。
初稿にない改稿由来の問題はbaseline_anchor `{missing:true,reason}`、現本文のfinal_anchorを必須にする。RESOLVEDも最終本文の確認箇所を持つ。edit_idsは実際の改稿transactionへ双方向に紐付ける。過去issueの消去や同IDの根拠変更を禁止。FUNCTIONAL_REPETITIONだけが根拠付きRETAINED_WITH_REASONとKEEPを選べる。

layerCoverageは有効item全件と完全一致する集合。id/expectedEffect/actual/reason/verdict SATISFIED/UNDERAPPLIED/OVERAPPLIED/DRIFT/NOT_VERIFIABLE。OFFは空。選択していない項目を追加しない。expectedEffectは受領値と一致。

sourceCoverageは全実体資料ごとにsourceId/source/actual/reason/verdict CHECKED/NOT_VERIFIABLE/CONFLICT。資料中の必須条件の抽出・適合の意味判定はホストの責務。
bodyFactsは本文actual/source/reason/verdict SUPPORTED/UNVERIFIED/NEW_SETTING。MANUSCRIPT_ONLYのみ、OPTIONAL_SOURCE_INTAKE契約によるINTERNAL_ONLYを用いる。少なくとも1件。全文から重要な事実・動作・変化を漏れなく抽出する責務はホスト。コードはその網羅性を証明できない。
checksはCONTRADICTION_AUDIT/CHARACTER_VOICE_AUDIT/INERTIA_AUDIT、前後話提示時はCONTINUITY_AUDIT。それぞれstatus CHECKED/UNVERIFIED/REGRESSIONとreason/actual。

未解決issue、不足layer、未確認source、未知事実、未確認checkをKEEPで隠さない。最終化はHOLD。設計権限が必要ならDESIGN_RETURN。

## 編集

edit: edit_id/op/issueId/source_anchor/before/after/final_anchor/issue_type/expected_effect/impact_scope/deletion_cost/reason/factStatus:EXISTING_MATERIAL_ONLY/authority。
操作語 KEEP/CUT/MERGE/MOVE/REWRITE/COOL/RESTORE/DESIGN_RETURN。KEEPは監査側の判断であり変更パッチではない。DESIGN_RETURNは設計へ戻し本文を改稿しない。
editsはbefore順の重複しないUTF-16区間。全beforeと区間を照合し、適用して全candidate本文を再構成する。final_anchorも実際のafter出力位置に一致。MOVEは既存範囲の削除と挿入の複数transaction、MERGEは対象区間を統合したafterとして表現する。どちらもissueのoperationと一致すること。
RESTOREは既存材料からの復元。新設定による穴埋めは不可。コードはfactStatusとauthority実体を確認するが、語義が新設定かどうかを完全自動認識することはできない。

post editChecks: edit_id/classification IMPROVED/REQUIRED/UNKNOWN/DEGRADED、heat/causality/voice/layerEffects/continuity/readerInference PRESERVED/LOST/UNKNOWN/NOT_APPLICABLE、reason/finalAnchor。
全editが対象。全体比較の劣化・未確認、効果不明の総合判断、新矛盾、新設定、因果・連続性の喪失はrollback対象。声・熱・layer効果・読者推測などの個別の文学的損失は自動rollbackしない。個別editのclassificationがDEGRADEDでも、当該editに具体的なsoft lossが記録されている場合は、全体比較がIMPROVED/NECESSARY_EQUIVALENTであることを条件に交換として扱える。`outcomeComparison.acceptedLosses` にedit_id、対象軸、before/afterアンカー、損失、受容理由、代替となる利得を明記した場合に限り、編集長が意図的な交換として引き受けられる。未記録のsoft lossはrollback。リスクの存在だけは拒否理由にしない。候補枝は証拠として残す。反復上限はHOLD。基準原文は不変である。

## 判定範囲

最終のSUCCESS_RUNTIMEは準備成果物SHAに紐付けた終端証拠を必要とする。成功後deliveryは機械的に生成し、本文と報告を分離する。sourceCoverage/layerCoverage/continuityCoverage/blindReviewStatus/knownLimitationsを必ず報告する。
機械証拠と文芸判断を混同しない。自己再検査・独立評価の未実施・審査保留を区別する。未提示の全シリーズへのPASS、作者不明保証、完全整合保証を発行しない。採用・正本上書きは別権限。

## v001.27 権限混入防止（自力再検収）

- layer item の根拠 basis は USER_LOCK/WORK_PROFILE/WORLD_AXIS/CHARACTER/BAND/READY/V2/CROSSCHECK/FROZEN の実体アンカーに限定する。PW_BODY、OPTIONAL_SAMPLE、V28_RUNTIME、過去/未来話やEP_LAYER自身の宣言を設計根拠としては使わない。
- source precheck の凍結必須条件は本文PW_BODYやサンプルから新設できない。EP_LAYER からの「文章効果」条件は許されるが、事実正本を新設することはできない。
- 本文の bodyFacts を SUPPORTED と認定する根拠に本文自身、EP_LAYER、v28、サンプルは使えない。診断のみなら本文由来の観測を UNVERIFIED として残せる。
- 初回・改稿後の scene.layers はいずれも選択済み集合の部分集合であり重複禁止。選択レイヤーが欠けている場合は診断を許すが、scene に根拠がないまま SATISFIED を宣言することはできない。
- これらは**文芸的意味の真偽を機械認証するものではない**。資料実読・解釈・作品全体の文学評価は別途必要。

## v001.28 反例からの権限・改稿追跡強化

- 発見issueを `RESOLVED` にするには、進行中の候補編集またはロールバックされていない確定編集の実在transactionへの `edit_ids` 参照が必須。未編集の初回監査で解決済み扱いにしない。
- rollbackした枝のeditは参照可能な歴史証拠だが、issue解決の根拠にできない。rollback後に問題が残るならHOLD/再編集へ進む。誤検出を正式撤回する場合は別の根拠付き手順が必要。
- EP_LAYER、V28_RUNTIME、PW_BODY、PRIOR_EP、NEXT_EP、OPTIONAL_SAMPLE 等が正本事実 `claims` を供給することを禁止。物語正本権限を持つ資料kindからのみ受理する。
- editのissue_typeを凍結した監査issueと同一に拘束し、型すり替えを拒否する。

いずれも機械的な証拠強化であり、編集後の文芸品質を証明するものではない。

- episode layerからのrequirement抽出は `scope:PROSE_EFFECT` と `layerItemId` を必須とし、選択されたlayer itemのexpectedEffectと完全一致させる。OFFならEP_LAYER起源のrequirementは0件。未選択項目や世界設定条件の流入を拒否する。前後話は連続性資料であり自動的な現話必須条件源にはしない。

- UTF-16区間アンカーはサロゲートペアの中間で開始・終了してはならない。本文・資料・edit.after・改行整形の出力はwell-formed UTF-16を必須とし、絵文字や補助平面文字の断裂を拒否。文字境界の保証であって本文品質の保証ではない。

- EXECUTION_QUEUEは実行手順の正本参照には利用できるが、単独で新規世界事実のcanonical claimやSUPPORTED body factの最終出典にしない。

## v001.29 EXECUTION_QUEUE 読了と権限の分離

EXECUTION_QUEUE は存在・SHA・全文読了の確認対象であるが、新たな必要ストーリー条件、設定・出来事、事実認証の単独根拠にしない。SOURCE_PRECHECK の出典別必須条件抽出検査も、同じ権限表に従って除外する。実話PACKを受け取った時だけ停止する矛盾を防ぐ。

## v001.30 本文運動とレイヤー再適用の閉路

**レイヤーは場所を見つけて終わりではない。** `layerCoverage` が `UNDERAPPLIED / OVERAPPLIED / DRIFT / NOT_VERIFIABLE` なら、必ず `issueIds` に実在の未解決 `issues` を結ぶ。そのissueは対象選択済み項目を `layerTargets` に含めること。自動的な「成功」や根拠なき編集は許さない。まず診断と編集可能な対象を確定し、ホストが本文を実際に `EDIT_PATCH` で改稿する。

改稿後に不足レイヤーを `SATISFIED` と申告する場合、元の対象issueを `RESOLVED` とし、同じ候補の編集transaction `edit_ids` に実際に結び付ける。全文場面マップと編集損失監査で再確認し、損失ならrollback。これは**編集の証拠**の検証であり、効果の芸術的真偽までは機械認証できない。`OFF` ではレイヤー再適用をしない。正本権限のない新設定を生み出さない。

`ISSUE_AND_EFFECT_AUDIT / POST_EDIT_RECHECK` の必須 `proseMotion` は `{verdict,reason,actual,issueIds}`。`verdict` は `INTENTIONAL / REWRITE_NEEDED / UNVERIFIED`。句点の数で一律にFAILしない。文長の配列、句点・非句点、主語、動詞位置、反復差分、会話と地の文の比率、息継ぎ、場面内の効果を本文アンカーに基づいて評価する。`REWRITE_NEEDED` は `CUT/MERGE/MOVE/REWRITE/COOL` のOPEN issueに紐付けて編集へ回す。`UNVERIFIED` は最終化をHOLD。`REWRITE_NEEDED -> INTENTIONAL` は実際に採用候補の編集transactionがなければ認証しない。

句読点や語句の改稿は内容編集 `EDIT_PATCH` 内で行い、`VISUAL_REFLOW` は従来どおり改行・独立した `＊` 区切りのみ変更可。本文の局所PATCHは**配布Runtimeの差分PATCHと無関係**。ホスト自身が改稿しなければ本体は自動作文しない。


## v001.31 設計到達目標と比較改稿の権限

`source/DESIGN_OBJECTIVE_EDITORIAL_DIRECTOR_v001.md` を参照。`SOURCE_PRECHECK.designGoals`、全文監査の `goalCoverage`、編集後の `outcomeComparison` を必須証拠として用いる。本文・話レイヤーの現状追認ではなく、出典付き設計目標への到達度を編集前後で比較する。目標未達に対するKEEPはHOLD。目標達成はホスト申告であり、真正な読後効果の機械証明ではない。

### v001.31 レイヤー戦略の例外

選択済みレイヤーでも設計目標を阻害する場合は `layerCoverage: SUPERSEDED` を選択できる。ただし話の `designGoals` に紐付け、根拠・代替技法・回避した損失・本文位置を記載する。対応するEP_LAYER由来の `conditionCoverage` のみ `REPLACED_WITH_GOAL_STRATEGY` として受理。正本ストーリー条件の除外は不許可。元のレイヤー契約は不変。未適用を隠すための万能例外として使ってはならない。


## v001.32 終端判断とレイヤー観測アンカー

話レイヤー `SATISFIED` は、同じitem IDでトレースした場面の本文区間と、提示した実現効果 `actual` が交差する必要がある。場面外の無関係な一文を全レイヤーの根拠にしてはならない。最終品質は `EDITOR_FINAL_JUDGMENT` に本人の明示的な責務と本文SHA、設計目的、残存リスク、未解決の矛盾・乖離の検出状態を申告させる。 `FINAL_EDITOR_PASS_HOST_JUDGMENT` は自己判断であり、独立審査を意味しない。


## v001.33 robustness audit binding amendment

- Issue identity fields (episode, type, source, baseline anchor, operation, intended effect, severity, deletion cost) are immutable for a given issue_id. A reinterpretation requires a newly documented issue.
- Issue final anchor must overlap a claimed scene; no scene-less evidence.
- LIGHT_PROOFREAD may legitimately have no designGoal. Only FINAL_EDIT requires an outcome comparison goalId. Allowed ranges are canonical baseline UTF-16 offsets, bounded and tracked through accepted edits, not current-text offsets.
- A baseline-identical result with historically resolved issues and accepted edits may not pass as a demonstrated improvement; defer to editor review. This check does not prove that all semantic reversals are detectable.
- If VISUAL_REFLOW changes the text SHA, revalidate a whole-text audit and its anchors against the final body before editor judgment.
- Delivery label metadata must not contain control/newline characters.


## v001.34 最終判定と二種類の編集範囲

- `FINAL_EDIT` の最終成果物を `SUCCESS_RUNTIME` として配布するには `EDITOR_FINAL_JUDGMENT` の明示 `PASS` が必須。`UNTESTED`、`SELF_RECHECK`、単独 `INDEPENDENT_REVIEW` は `HOLD_EDITOR_REVIEW`。機械は文芸判断を代行・証明しない。
- `LIGHT_PROOFREAD.allowedRanges` は**語句・文字・句読点を変更できる編集操作**の原稿基準範囲。原位置を追跡して外部の文字変更を拒否する。
- `VISUAL_REFLOW` は全ルートで**全文の表示整形**を許す。行分割・空行・単独区切り行に限り変更可能で、語句・句読点・空白/タブは変更不可。範囲制限を意図する依頼は、全体整形が許されるかを確認してから開始する。整形で本文SHAが変わるなら、最終本文への再アンカーを必須とする。
- 解決済みissueの修復を担った編集の実効範囲に、後続編集が重なった場合、履歴の `edit_id` の存在だけで `RESOLVED` を継承できない。新しい評価でOPENに戻して再編集するか、HOLD。座標追跡は文字範囲であり、意味的打消しの完全検出ではない。
- 受領ラベル、全候補タイトル、採用タイトル、納品直前ラベルに同一の制御文字拒否を適用する。


## v001.35 固定本文の出自と変更・評価証拠の交差

`lockedText` は「どこかに同一の文言が残る」契約ではなく、**元稿の固定箇所を不変にする契約**。baselineAnchorを明示した場合は当該元稿箇所を拘束し、省略時は同文言の元稿全出現を保護する。各編集transactionについて被保護区間との交差を確認し、前方編集による原位置のオフセット変化を追跡する。候補が劣化してロールバックした場合、出自マップも復帰する。VISUAL_REFLOWでは文章の見た目の座標変化だけを再結合する。固定文言内の改行追加・文字変更は保護違反。現版は固定箇所の**明示的な移動**を許可する別権限プロトコルを持たず、その場合はHOLD/設計相談とする。

`POST_EDIT_RECHECK` の `editChecks[].finalAnchor` は各 `edit_id` の実際の編集後テキスト区間と交差している必要がある。`outcomeComparison.before/after` は確認対象の一連の差分の少なくとも一つと実際に交差する必要がある。削除・挿入などゼロ幅の差分は境界を含む根拠を認める。これらは**アンカーの関連性**を機械的に検査するもので、編集長が評価した文学的優劣の正しさまでは保証しない。


### LIGHT_PROOFREAD bounded origin authority (v001.39)

`allowedRanges` permits editing source positions only; it does NOT mint an unbounded new editing surface. Adjacent source ranges form one authority island. For each island with original UTF-16 length N, the maximum live UTF-16 length after any confirmed or pending patch is N + min(8, max(2, ceil(N/4))). All generated characters retain a source-origin position within the original island. Subsequent edits share the same limit; successful patches do not reset the budget. A structural newline insertion via `EDIT_PATCH` is denied; `VISUAL_REFLOW` remains the proper layout channel and cannot change lexical content. Normal one-character substitutions, small punctuation insertions, and re-corrections within the cap remain legal. Substantive prose growth belongs to `FINAL_EDIT`, not light proofreading. The cap is an explicit fail-closed editorial-scope policy, not a literary quality metric.


### VISUAL_REFLOW standalone ＊ line strictness (v001.40)

The only presentation elements removed by `lexical()` and `lexicalPositions()` are line terminators (`CR`, `LF`, `CRLF`) and lines whose entire content is the single character `＊` (U+FF0A). A line containing any additional character, including ASCII space, TAB, U+3000, U+000C or U+FEFF, is NOT a dispensable divider. Those characters are lexical content and cannot be newly injected or deleted during VISUAL_REFLOW. Pre-existing nonstandalone divider-looking lines may remain byte-identical through legal paragraph reflow. Protected lockedText origin spans, grapheme boundaries, LIGHT_PROOFREAD's bounded origin policy, and host final literary judgment remain independent gates.


### Fixed `＊` source-role provenance (v001.41)

A `＊` appearing inside a prose line is lexical text; an exact standalone
`＊` line is a changeable visual divider. `VISUAL_REFLOW` must not use a
neighboring identical glyph as proof that a locked prose `＊` retained its
origin. For a locked inline `＊`, the runtime checks the original sequence
of prose/divider roles within its neighboring non-star text gap. Equal-count
role permutation is ambiguous and must STOP, even when lexical text and the
locked glyph's byte sequence are unchanged. Add/remove standalone dividers
remain legal when role sequencing can be preserved. This is a conservative
provenance check, not a proof of actual author edit history.


### LIGHT proofreading visual provenance and newline ownership (v001.42)

`allowedRanges` is an authority over original text and visible graphemes,
not a way to change a neighboring unauthorized character by appending an
otherwise authorized combining code point. All grapheme clusters containing
one or more originally unauthorized UTF-16 source units must retain exactly
the same source units in the same grapheme cluster and the same textual order
after each edit transaction. This check is in addition to the baseline
origin / island-budget guard, and does not invent user permission. LIGHT
cannot author Unicode category Cf formatting controls, including bidi overrides;
these require a different, explicitly authorized composition workflow.

LIGHT `EDIT_PATCH` is for local lexical corrections only. An edit touching
any pre-existing CR, LF, U+2028 or U+2029, or inserting one, is forbidden;
REWRITE with an empty `after` cannot bypass the restriction. Paragraph layout,
including valid line-break deletion, belongs to `VISUAL_REFLOW`, whose other
lexical-preservation and fixed-provenance checks remain applicable.


### LIGHT proofread control characters (v001.43)

LIGHT `EDIT_PATCH` can correct ordinary lexemes and punctuation, but must
never newly author, replicate, move or delete C0/C1 controls
(U+0000–U+001F, U+007F–U+009F, including TAB, ESC, VT, FF, NEL, CSI).
This applies both to zero-width insertions and nonempty REWRITE replacements.
Original prose containing a control is kept unmodified when it is outside
an edit. A byte-identical no-op is not an EDIT_PATCH and must be
represented as a KEEP decision rather than a fabricated edit transaction.
A changed replacement touching a control requires distinct explicit approval,
not a LIGHT authority. LF/CR and Unicode Cf policies are cumulative; normal
punctuation and character corrections remain allowed. This is about source
control-code points in generated text, not a claim that downstream terminals
executed them.


### FINAL_EDIT body-control provenance and no-op rule (v001.44)

Ordinary `FINAL_EDIT` may rewrite, extend, and reorganize prose under the
existing editorial authority and review gates. It may **not** newly author
unsafe C0/C1 control codes, Unicode category `Cf` format controls, or
U+2028/U+2029 in an `EDIT_PATCH` without a separately specified authorization
workflow. The default generic Runtime does not supply such a privileged mode;
these attempts result in `STOP_UNSAFE_EDIT`. The same rule applies to terminal
escape sequences containing controls. CR/LF edits follow the **existing route-specific rules**. In particular,
`VISUAL_REFLOW` may add/remove CR/LF for display formatting under its lexical
checks. This policy addition does not narrow ordinary `FINAL_EDIT` content
rewrites or expand `LIGHT_PROOFREAD` authority.

Control/format characters received in an original manuscript remain source
content. No cleanup silently strips them. A FULL edit must leave such characters
outside its changed spans, and the final delivery must preserve their ordered
source sequence (except CR/LF presentation changes). A specialized text/rendering
workflow could add explicit authority for altering those controls in a future
version, but no generic permission is inferred merely from FINAL_EDIT.

An `EDIT_PATCH` requires genuine before/after change, evidenced by anchors and
issue resolution. Byte-identical no-op PATCH is **not accepted**: leave the text
untouched via a `KEEP`/no-edit decision. Do not weaken the patch-evidence gate to
make a no-op appear as a successful edit.

These changes do not introduce 0-to-1 story authoring, an independent literary
reviewer, or authority to create undocumented narrative facts.


### VISUAL_REFLOW grapheme and original-control context integrity (v001.45)

For display-only reflow, preserving a code-point projection is necessary but
not sufficient. After removing only CR/LF/CRLF and exact standalone `＊` divider
lines, the ordered sequence of *displayed Unicode grapheme clusters* must be
identical before and after reflow. Break insertion/deletion that splits a
combining-mark unit, variation-selector emoji, ZWJ sequence, modifier,
regional-indicator flag or comparable grapheme is refused. A legal paragraph
break between independent grapheme units remains allowed. Existing locked-text
provenance checks are applied first and retain their earlier STOP reasons.

Controls already present in the received manuscript are preserved in place.
The source ordered-control check remains, but it is complemented by an
*original control context* check at EDIT_PATCH, VISUAL_REFLOW and final
delivery: editing surrounding visible characters or removing a separator to
assemble a new terminal/display control sequence from an old ESC, CSI,
bidirectional control or other Unicode format control is not covered by normal
FINAL_EDIT authority. A conservative same-line context is frozen for active
C0/C1 and display controls, while ZWJ/ZWNJ already forming valid text clusters
are guarded at the grapheme-unit level so unrelated prose on their line stays
editable. A genuinely special text/rendering workflow needs separately
approved control authority; no exemption is inferred here. Unchanged received
controls are never silently stripped.

This is a machine-edit authorization policy, not proof of literary quality or
proof that a downstream terminal executes any escaped text.


### Edit ID trust boundary and replayable STOP (v001.46)

`edit_id` is host-supplied, untrusted metadata. An ID is never authority to mutate an ordinary JavaScript object's prototype. `__proto__` is reserved and rejected during EDIT_PATCH evidence validation, in either `FINAL_EDIT` or `LIGHT_PROOFREAD`, as `STOP_UNSAFE_EDIT / EDIT_ID_RESERVED_PROTO_KEY`. A rejected edit results in a sealed `snapshotSha` and a replayable event ledger; `validateEditorSession` must report `SESSION_VALID`, with no delivery or accepted artifact. The dynamic edit-footprint mapping uses a null-prototype data dictionary. Normal labels, including `constructor`, `toString`, `__defineGetter__` and numeric-looking strings, remain permitted. No literature-quality or independent-host assessment is implied by these mechanical checks.


## v002.1 Optional adaptive second-pass extension（導入時履歴。現行既定はADAPTIVE）

The original evidence contracts remain in force. With `request.secondPassPolicy="ADAPTIVE"`, follow `source/ADAPTIVE_SECOND_PASS_SELECTOR_CONTRACT_v001.md`. The additional host actions are SECOND_PASS_SELECT and SECOND_PASS_AUDIT. At introduction, existing request types and non-opt-in runs remained unchanged. For current defaults see NEW_FINAL_EDIT_DEFAULT_CONVERGENCE_CONTRACT_v001.md.


## v002.2 | Model-first editorial director, host execution contract

`BOOT_READ_ORDER` now includes `source/MODEL_FIRST_EDITORIAL_DIRECTOR_CHARTER_v001.md`, and each `FINAL_EDIT` pending action carries `modelFirstEditorialPolicy.contract` plus concise, generic editorial instructions. The host **must read the charter** and use the current available model to judge the best attainable outcome for the particular work, rather than optimize a fixed count or simply satisfy evidence gates. Material reuse, full recomposition, and an explicit comparison with earlier versions are permitted within original design authority. Existing `EDIT_PATCH` and `VISUAL_REFLOW` permissions remain distinct: do not smuggle punctuation or significant spaces through reflow. The charter is neither a new source of story facts nor a literary quality oracle. Stored sessions from v002.1 are not directly migratable; start from original sources. v003 promotion remains user-governed, not an automatic score or feature-count event.


### v002.7 | Final-edit surface decision gate (generic)

Before TITLE_DECISION/VISUAL_REFLOW, all fresh `FINAL_EDIT` sessions default to `SURFACE_JUDGMENT` (`surfacePolicy:CONVERGED`). Host-model evidence compares retention versus an actual alternative in each contiguous manuscript window for the independent axes `STOP_AND_FLOW` and `DIALOGUE_AND_PAUSE`. A `REOPEN` requires a grounded actionable `PROSE_MOTION` issue and anchored lexical `EDIT_PATCH`, then another full-body review on the new text. `surfacePolicy:OFF` is explicit compatibility only. This gate cannot certify aesthetic perfection and does not count sentence-ending marks as defects. It does NOT extend VISUAL_REFLOW's lexical authority. Full contract: `source/PURPOSEFUL_SURFACE_JUDGMENT_CONTRACT_v001.md`.
