## v002.12 | Maximum editorial responsibility (candidate)

`FINAL_EDIT` uses the current host model's highest attainable literary judgment, not a low-risk or minimum-change objective. The original is a baseline and material reservoir, not a preferred answer. A real non-selected challenger trial (full variant or excerpt) and a body-bound maximum-value responsibility record are required before final PASS. Risk is disclosed and evaluated, not used as a veto by itself. Deliberate soft literary losses (voice, heat, layer effect, reader inference) may be accepted only when anchored and explicitly exchanged for a stronger net result; causality, continuity and canonical facts remain hard boundaries. The Runtime validates the evidence route and responsibility record, not artistic truth or model capability beyond its current ceiling. See `source/MODEL_FIRST_EDITORIAL_DIRECTOR_CHARTER_v001.md` and `source/LITERARY_AUTONOMY_DECISION_CONTRACT_v001.md`.

v002.12 is a candidate and is not canon. v002.10 and v002.11 sessions remain bound to their original Runtime identities; do not replay or silently migrate their snapshots here. No automatic canon promotion.

## v002.11 | Literary autonomy (frozen candidate predecessor)

`FINAL_EDIT` requires host-authored `literaryAutonomy` evidence at `INDEPENDENT_REVIEW_BOUNDARY`. The editor may keep the original, repair locally, recompose or rewrite under hard canon boundaries. Method-of-expression is not immutable design authority; established facts still are. No method is preferred by length or edit count. The runtime validates provenance, anchors, missing alternatives, actual edits and source scope, not artistic truth. Explicit OFF existed in v002.11; v002.12 makes the base literary responsibility gate mandatory.

## v002.8 | Cross-work unified visual house style (candidate)

All new FINAL_EDIT runs default to `displayPolicy: UNIFIED`. After punctuation/quote review and reflow, `DISPLAY_STYLE_AUDIT` examines the finished reading surface against a **shared house presentation grammar**, instead of copying each original manuscript's density. Whole-text window coverage and SHA binding are required. Gross density outliers force a new VISUAL_REFLOW (max 4 attempts, then HOLD). This is a presentational quality guard, NOT an absolute mechanical proof of aesthetics. Punctuation remains model-chosen via EDIT_PATCH, not stripped by a formatter. `displayPolicy: OFF` exists only for explicit compatibility. See `source/CROSS_WORK_VISUAL_HOUSE_STYLE_CONTRACT_v001.md`.

## v002.6 | Default-on two-pass convergence for new FINAL_EDIT sessions

`FINAL_EDIT` now defaults to `secondPassPolicy: ADAPTIVE` and `possibilityPolicy: DIVERSE`. The prior silent bypass (`undefined` treated as OFF) contradicted the intended two-stage editing workflow. The effective choices are visible in pending actions and work reports. Explicit `OFF` remains available for intentional compatibility, and non-`FINAL_EDIT` routes do not turn on editorial passes. Original v28 default ON, optional story pack, canon boundaries, and all other v002.5 behavior are retained. All literary source extraction and editing remain the host model's responsibility; tests verify the *required route*, not that the host chose the best prose.

## v002.5 | V28 default ON + optional episode-pack reception

A missing episode pack or EP_LAYER does **not** disable resident v28. `FINAL_EDIT` defaults to `layerUse:ON` and requires a manuscript-grounded v28 prose plan (SURFACE/PRESSURE/ROUTING) and audit at every step. A supplied episode application remains authoritative for its declared items; explicit OFF requires a source-backed episode activation or a deliberately authorized request. No inferred episode-specific bindings or narrative facts. See `source/TS90_V28_DEFAULT_ON_EDITOR_POLICY_v001.md`.

## v002.4 | Optional story-pack and manuscript-only reception

The episode/story pack is **not** a mandatory input. Default `sourcePolicy: "AVAILABLE_ONLY"` accepts individual TXT manuscripts with `intent: "FINAL_EDIT"`, `episodeId` and `body`. A missing `layerContract` is legal when no EP_LAYER source is present; resident v28 still applies to the manuscript by default and requires a grounded prose plan. If supplied, the contract is validated as before. The default continuity mode `AVAILABLE_SCOPE` checks only supplied sources, marks missing prior/next episodes as unverified, and NEVER declares full-series consistency. To demand strict pack-shaped sources and neighboring episodes, use `sourcePolicy:"STRICT_PACK"` with `continuityScope:"SERIES_CONTEXT"`; `requiredSourceKinds` always remains a hard requirement. A separately requested `SERIES_CONTEXT` still requires both neighbors.

Where no external authoritative source exists, the Runtime enters `MANUSCRIPT_ONLY`: no external design goal may be invented, manuscript observations must be explicitly marked `INTERNAL_ONLY` (not `SUPPORTED`), and reports expose `externalCanonVerification: NOT_VERIFIED_NO_EXTERNAL_CANON`. Edits can be made on internal coherence, prose and declared user locks, but consistency with unprovided canon and episode-layer effects is **unverified**, not PASS. Body header statements such as `packReread: PASS` are untrusted draft text, not actual pack or verified evidence.

See `source/OPTIONAL_SOURCE_INTAKE_CONTRACT_v001.md`; old serialized sessions require the original runtime for replay.

## v002.2 | Model-first editorial director (stabilization candidate)

STATUS: `STABILIZED_CANDIDATE / NOT CANON`. This is the current **v002.x line**; v003 remains a separate, explicit user-approved major-version decision. See `source/MODEL_FIRST_EDITORIAL_DIRECTOR_CHARTER_v001.md` (also listed in BOOT_READ_ORDER).

The editor uses the current host model's full available literary judgment. The runtime manages source authority, grounded editing decisions, material reuse/recomposition, optional adaptive second pass, comparison, preservation of strengths, final artistic PASS/HOLD, and replayable evidence. No mandatory punctuation/whitespace/word-count rubric was introduced. The host may choose whole-work recomposition when justified by actual source and effect.

FINAL_EDIT pending actions now include `modelFirstEditorialPolicy`, identifying the charter and editorial boundaries. This is a **host instruction surface**, not an embedded LLM or an automatic literary-quality meter. Any lexical change including punctuation or meaningful spaces belongs in `EDIT_PATCH`; `VISUAL_REFLOW` remains for line breaks and permitted standalone `＊` only. Model-driven judgment can use them together in sequence. Existing v002.1 saved sessions cannot be silently treated as v002.2.

**Package usage:** `npm start`, `npm test`, `npm run verify`, `npm run verify:package`. User acceptance is still required for canonical adoption.

## v002.1 | Adaptive Second Pass (candidate)

New **opt-in** `secondPassPolicy: "ADAPTIVE"` on `FINAL_EDIT`. After the first-pass edit/recheck loop reaches KEEP, `SECOND_PASS_SELECT` asks the editorial host to provide grounded A-E assessments and freezes a multi-method selection, then `SECOND_PASS_AUDIT` checks every selected method. Additional edits reuse the existing edit/rollback loop. Default OFF for replay compatibility. See `source/ADAPTIVE_SECOND_PASS_SELECTOR_CONTRACT_v001.md` and `test/second-pass-selector.test.js`. The selector validates evidence and gating; it does **not** autonomously understand prose or certify literary quality.

# TS90 v002 統括文芸編集Runtime 候補

STATUS: TMP / CANDIDATE / NON-CANON. v001.46収束版からのメジャーバージョン候補。 採用・正本差替えは行っていません。

Node.js 20以上、外部依存なし。ZIPを展開したディレクトリだけで起動できます。ネット接続やAPIキーは不要です。自然言語の診断・文芸編集はホストが行い、このJavaScriptは受領・権限・差分・反復・再検査・終端証拠を検証します。自動小説改稿モデルは内蔵しません。

```bash
npm start
npm test
npm run verify
npm run verify:package
```

`npm start`は `WAIT_FOR_RECEIVABLE_TEXT`。本文を書き始めません。

v002移行規約は `source/MAJOR_VERSION_V002_CONVERGENCE_CONTRACT.md`。v001.46の保存セッションを無言で自動移行しません。スキーマ名は構造非変更のため引き続き`v001`です。

```js
import {createEditorSession, resumeEditorSession, validateEditorSession} from './START_HERE.js';
const session = createEditorSession(request);
// pendingActionの全文・sourceScope・expectedEvidenceをホストが読み、対応する戻り値を作る。
const next = resumeEditorSession(session, hostResult);
// 保存前も再開前も普通のJSON往復が可能。保存状態はリプレイで再検証される。
validateEditorSession(JSON.parse(JSON.stringify(next)));
```

実行可能な人工例は `test/helpers.js`、負例・受入例は `test/converged.test.js`。人工ホストは機械経路の試験器です。自然言語編集の品質証明には使えません。

## 実行入口

`intent`: `BOOT / CONSULT / DIAGNOSE_ONLY / LIGHT_PROOFREAD / FINAL_EDIT / TITLE_ONLY`。
`FINAL_EDIT`だけが `CONVERGED_FINAL_EDITOR`。自然言語の曖昧な依頼は `WAIT_FOR_EXPLICIT_INTENT`。機械側で意図を確定できる場合は明示intentを渡してください。

本文は `body`、対象は `episodeId`、保持する核は `coreToKeep`。本文は改変しないbaseline、未確認candidate、再検査済confirmedとして別に管理します。KEEPも正規判断です。字数・編集率・場面数のノルマはありません。

本格編集に必要な資料種は USER_LOCK / WORK_PROFILE / WORLD_AXIS / CHARACTER / READY / V2 / EP_LAYER / CROSSCHECK / FROZEN。通常は前後話も必要です。`continuityScope: EPISODE_ONLY` をユーザーの指定範囲として明示した場合、前後話の提示を必須にしません。その場合もシリーズ全体はUNVERIFIEDです。BAND、EXECUTION_QUEUE等は提示時に照合し、追加必須種は `requiredSourceKinds`。不足はHOLDです。

外部資料は `sources: [{id,kind,status,text,sha256,episodeId?,claims?}]`。`MACHINE_BYTES_PRESENT` はバイト実体確認だけを意味します。読了はSOURCE_PRECHECKでの `HOST_ATTESTED_READ`。読解・意味の正しさは機械認証しません。未提示資料を存在したものとして作ることは禁止です。

layerContractは `source / activation / bindingManifest / items`。EP_LAYER中の明示JSONと完全に紐付けます。既存Markdownを使う場合は、受領ホストが資料に基づいてこのJSONを抽出し、その抽出資料も外部EP_LAYERとして渡します。Runtimeが推測して抽出・有効化することはありません。抽出の意味的妥当性はホスト確認です。

v28全文を常備し、元バイトを保全します。OFF/PRESET/SELECT/FULLはDS90 activation契約由来です。bindingManifestのdynamicOverlay/autoInsert/profileActivates制約はDS/PW binding由来です。v28本文がこの4モードを宣言しているとは扱いません。各itemは既存READY/V2等へのbasisとexpectedEffectを持ちます。v28は設定・事件を作る権限ではありません。

## 中断・再開とCLI

```bash
node src/cli.js start request.json > session.json
node src/cli.js resume session.json host-result.json > next-session.json
node src/cli.js validate next-session.json
node src/cli.js pause next-session.json USER_PAUSE > paused.json
node src/cli.js continue paused.json > resumed.json
node src/cli.js extend-budget budget-hold.json 2 > extended.json
node src/cli.js report success-session.json
node src/cli.js deliver success-session.json output
```

`SOURCE_PRECHECK → WHOLE_TEXT_SCENE_MAP → 全文監査 → 必要skillを選んだ編集 → 全文再検査`を反復。各反復で声・因果・layer効果・前後話・熱・推測余地・損失を再確認します。失われた熱・新矛盾・劣化・効果不明は確定せずrollback。上限はHOLD、`extend-budget`で明示再開できます。
資料不足から再開する場合は不足資料を加えた新requestで再受領します。旧HOLDをSUCCESSに書き換えることはできません。

最終本文のタイトル決定後にVISUAL_REFLOWを行い、語句・句読点・空白を保全して改行と独立した区切り行のみを調整します。整形により全文SHAが変わった場合は POST_REFLOW_EVIDENCE_REBIND にて最終本文の場面・問題・出典アンカーを再照合するまで最終判断へ進めません。独立再読境界を経て、最後に本文・報告・成果物SHAに紐付いた終端ゲートを通します。再開時はイベント列から全状態を再構築します。

納品本文と報告は `delivery.files`。そのSHAと、終端で確認したprepared artifactのSHAを区別します。終端前artifactの報告はPENDING_TERMINAL、成功後deliveryの報告はRUNTIME_EVIDENCE_PASSです。CLIは検証済み成功セッションだけをファイル化します。

## 品質評価と信頼境界

- `SUCCESS_RUNTIME / RUNTIME_EVIDENCE_PASS`: コードによる機械証拠検証。
- `GROUNDED_SELF_RECHECK`: 根拠を持つホスト自己再検査。独立評価ではありません。
- `FINAL_EDITOR_PASS_HOST_JUDGMENT`: 編集長ホストが設計適合・矛盾・乖離・小説としての成立について明示した最終PASS（ホスト自己判断。第三者評価ではありません）。
- `FINAL_EDITOR_PASS_HOST_ATTESTED`: 別reviewerIdと本文SHAに紐付くレビュー実体が提示された場合の、ホスト申告による品質判定。機械的な文学認証ではありません。
- `UNTESTED`: 評価未実施。盲読をしていなければ常にblindReviewStatusはUNTESTED。

ホストの意味判定、新事実の完全検出、資料読解、全文中の事実抽出網羅性は自動保証できません。ホストの明示的な最終編集判断は受理しますが、それを独立検証済みの文学評価とは表示しません。完全整合・作者不明は保証しません。外部評価のreview artifactも暗号学的に本人認証しません。

セッションはHOST_INTERNAL_NON_CRYPTOGRAPHIC。SHAとリプレイは整合性検査であり、全イベントを一貫して捏造できる悪意あるホストに対する署名認証ではありません。

## 旧版互換

旧v001.25は `legacy/` に全ファイルをバイト保持。A/B/Cは `import {legacy} from './START_HERE.js'` または旧 `legacy/START_HERE.js` を明示して利用できます。旧114テストを新版npm testでも実行します。旧版の成功は新版の最終編集成功へ昇格しません。
新版トップレベルのcreateTS90RuntimeSession等は統括APIの別名です。旧request形状の自動変換は行いません。

旧版名の残留は `legacy/` とそのsnapshot manifestだけです。ACTIVE entry/program/registry/packageは1.33に統一しました。v28原文および由来資料の歴史的バージョン記述は改変しません。

## v001.27 自力改修について

旧v001.26で受理されてしまった6つの不正入力例に対し、正本権限と本文・場面レイヤーの出典境界を追加。前後話と話レイヤーを参照しつつ、未適用は診断対象として保持する。詳細は `source/CONVERGED_EDITOR_CONTRACT.md` と `test/adversarial-review.test.js`。機械的検証の拡充であり、実15K級本文の文芸品質試験は引き続き未実施。

## v001.28 防御強化候補

- 発見されたissueを `RESOLVED` にするには、accepted/current editの追跡証拠が必須。ロールバック済み編集は受理しない。
- EP_LAYER/V28/PW_BODY/EXECUTION_QUEUEを新規物語事実の直接正本権限に昇格しない。EP_LAYERからの本文効果要求は選択されたlayer idに一致する `PROSE_EFFECT` だけとする。
- EDIT transactionのissue_typeは監査時のissueと同一に固定。
- UTF-16文書およびアンカーのサロゲート断裂を拒否する。
- v001.27機械テストとlegacyテストを回帰対象として維持し、新たな反例を含む231件の試験を実行。
- **未実装**: 実Markdown話PACKからの権限付き編集契約自動抽出、ホストによる15K字実小説の自律改稿、品質の独立盲読検証。`SUCCESS_RUNTIME`は文芸品質の最終保証ではない。

詳細は `source/CONVERGED_EDITOR_CONTRACT.md` と `test/adversarial-round2.test.js`。

## v001.30 実作品入力で判明した工程資料の権限デッドロック修正

EP012の実話PACKの受領試験により、EXECUTION_QUEUEを新規物語条件の出典として禁止しながら、SOURCE_PRECHECKでは全件必須抽出を要求していた衝突が判明しました。v001.30はEXECUTION_QUEUEを全件読取照合の対象には残したまま、正本由来の必須条件抽出の対象から除外します。工程文書を世界設定の正本として扱いません。

元のv001.28からの変更はこの一箇所と回帰テスト／版表示です。通常起動と全部入りZIP納品はPATCH不要。文芸編集能力は引き続きホストの責務であり、機械PASSは文芸品質証明ではありません。

## v001.30 編集循環の強化（候補）

本文運動 `PROSE_MOTION_AUDIT / proseMotion` を監査に追加し、句点の残しすぎや反復の機械化を本文アンカー・issue・改稿に接続します。選択された話レイヤーの不足/過剰/ドリフトは issue に接続し、編集したと偽ってSATISFIEDに戻すことを拒否します。句点を機械的に消す規則ではありません。自然言語の判断と実改稿はホストが担当し、機械テストPASSは文芸品質PASSを意味しません。

## v001.31 設計目的中心の編集長判断

`source/DESIGN_OBJECTIVE_EDITORIAL_DIRECTOR_v001.md` に従い、FINAL_EDITでは設計資料の出典つき `designGoals` を受領時に固定し、全監査で目標達成を検証します。編集後の `outcomeComparison` は元稿・直前稿それぞれとの利益/損失を要求。劣化・不明ならrollback。**これはホスト評価を検査する契約であり、文章を自動生成したり文芸品質を保証したりするものではありません**。

### 話レイヤーの戦略的な不採用（v001.31）

話レイヤーは設計目標のための技法であり、適用率の最大化自体を目的にはしません。達成済みの設計目標をより自然に届ける必要があれば、本文に根拠を持つ `SUPERSEDED` を編集長が申告できます。根拠・代替技法・避ける損失と当該設計目標を示し、EP_LAYER由来の文章効果要求だけを `REPLACED_WITH_GOAL_STRATEGY` として記録します。原本v28、物語の確定条件、禁止線の変更権限は生じません。

## v001.32 編集長の最終文芸判断

`INDEPENDENT_REVIEW_BOUNDARY` は第三者レビュー専用ではなく、責任分界を明示する最終品質ゲートとしても使います。独立した別人の評価が実際にない場合、`EDITOR_FINAL_JUDGMENT` を送ります。`PASS` には元稿と改稿のSHA、設計目標ID集合、矛盾・乖離の未解決検出なしの監査、実際の小説として成立するかの編集長判断、懸念の自己申告、本文引用を必要とします。

`FINAL_EDITOR_PASS_HOST_JUDGMENT` は**編集長本人の明示判断**であり、第三者独立審査でも数学的な矛盾不存在証明でもありません。最終HOLDも明示可能です。編集長の自己判断を機械試験と混同せず、両者を揃えて終了判定をします。

このRuntimeは自然言語モデルを内蔵しません。ホストは設計原本、PW稿、話レイヤーを実際に読み、必要な改稿を自分で行います。機械的に成功させるための作り話の根拠・偽造審査は禁止。

## v001.33 豆の耐久監査修正（2026-10-21）

外部監査で再現された6件と関連2件を受け、v001.32の完成判定を保留して改修。既知issueの操作/目的/元アンカー等を固定し、異なる場面を誤参照するissueを拒否。解決済みissueがあるにもかかわらず最終全文が元稿と完全一致する逆操作をHOLD。LIGHT_PROOFREADでは合法なdesignGoalsなしのルートを許し、allowedRangesを原稿長とUTF-16境界で受領検証、確認済み編集を跨いでも原稿オフセットを保持。VISUAL_REFLOWで本文SHAが変われば最終本文の監査アンカーを再入力・再検査。納品見出しの改行・制御文字を拒否。

**限界:** ホストの意味判定と文学的良否は機械保証できず、編集の部分的打消しなど全文同一に至らない意味上の無効化も、自動で網羅検出できません。凍結issueの再分類は別IDと理由を伴う通常監査を使用。監査結果の自己署名は暗号学的な第三者認証ではありません。


## v001.34 | 外部耐久監査 v002 の対応（2026-10-21）

- v001.33はA1（部分取消）、A2（編集長判断なしの終端）、A4（タイトル制御文字）でFAIL。現行候補 v001.34 は監査8件に再照合し、旧277件と新9件の機械試験を実行する。
- 旧編集の実効範囲を、後続差分の文字オフセット変化を追跡して保持。以前解決したissueの修復箇所が上書きされたなら、過去edit IDだけでRESOLVEDを継続することを禁止。HOLDまたは再編集が必要。
- FINAL_EDITの納品には編集長自身の明示的EDITOR_FINAL_JUDGMENT/PASSを要求。UNTESTED/SELF_RECHECK/単独INDEPENDENT_REVIEWは最終納品を閉じられない。
- 入口のラベルだけでなくTITLE_DECISIONで提示した全候補、採用タイトル、最終納品ラベルを同じ安全性検査へ通す。
- LIGHT_PROOFREAD.allowedRangesは文字編集に対する原稿座標の制限。VISUAL_REFLOWは語句を不変にする全文の表示整形工程であり、その範囲制限とは独立。原稿・句読点・空白/タブの変更は不可。整形後の全文は再監査する。
- 文芸品質はホストの明示判定。機械的PASSだけで小説の完成を証明するものではない。
- 運用上は独立のRuntime本体ZIP一式だけで起動。差分PATCH不要。旧v001.25とv28はバイト保持。


## v001.35 豆の独立監査第3波に対する権限境界修復（2026-10-21）

- v001.34で再現したF01（固定台詞を別の位置へ補填して保護を回避）とF02/F03（改稿効果・前後比較を変更と無関係な引用で証明）を塞いだ。
- lockedTextは受領稿の元出現位置へ紐付け、後続編集の座標移動とVISUAL_REFLOWを追跡。**元の固定箇所への編集を拒否**する。別位置に同じ文字列を追加しても救済されない。従来のlockedText指定だけの場合、同じ固定文字列の受領稿内の全出現を保護。特定出現だけを固定する場合は `baselineAnchor: {start,end,quote}` を併用。固定台詞の移動許可は未実装のため通常の変更としては許可しない。
- POST_EDIT_RECHECKの各editChecks.finalAnchorは対応するedit_idの変更後の実範囲と交差、outcomeComparison.before/afterは編集前後の実差分（ゼロ長は変更境界）に関係することを検査。全体評価には全文アンカーを使えるが、**文学的改善の真偽まで数式で証明するわけではない**。
- 受入済みの旧286機械テストを維持し、負例・合法例の追加12件を回帰テストとした。EP012/EP039の保存済みホスト判断は版更新後のAPIに沿って初手からリプレイ検証する。
- 新版セッションスキーマの識別子は互換維持でも、旧v001.34のセッションは新版として読み替えできない。元requestとホスト出力から新版で再計算する。




## v001.36 | 豆の独立監査第4波への修復（2026-10-21）

- 固定対象は**受領本文中の元の出現位置と文字列**を保全する。別位置への同文言追加は許可し、同数補填で元の台詞を消すことは拒否する。編集後の原位置追跡を判定根拠とする。
- VISUAL_REFLOWで本文SHAが同じなら改行込みの固定文言もそのまま継続。改行の変更がある場合は固定句の先頭・末尾の字句座標から元の文字列全体を照合し、固定内部の改行を含む変更は拒否。改行だけの固定指定等、字句出自を追えない非同一整形は保守的STOP。
- 作業タイトル・部名・エピソードID・採用/候補タイトル・納品見出しは共通のsafeDeliveryLabelを使用。C0/C1、改行、方向書式制御文字を禁止。意図的な双方向文字の利用は別の明示的許可フローが必要（未実装）。通常の日本語・英数のタイトルは許容。
- npm testの自動検査は機械的な検証。EP012/EP039については保存済みホスト判断のリプレイによる回帰確認であり、新規の文芸評価は行っていない。


## v001.37 | 豆の独立監査第5波への修復（2026-10-21）

- `baselineAnchor` 未指定の固定文言は、受領時本文の **重複開始位置も含む全出現** を原位置保護する。
- 固定台詞の保護はUTF-16出自とUnicode書記素クラスタ境界を両方確認。結合濁点・variation selector・ZWJ等の境界結合による表示変更を拒否し、独立した文字の前後追加は許可。
- VISUAL_REFLOW後にも書記素境界を確認。本文無変更整形および元ロック内の複数行/CRLF保護は維持。
- 一般納品ラベルはUnicode Cf（不可視の書式制御を含む）を拒否。特殊な意図的書式は別途明示権限の設計が必要（この候補には未実装）。
- 機械的出自検査は文学的同一性・読後感の保証ではない。ホストによる作品全体の判断と分離。外部PATCH不要の完全統合Runtime。


## v001.39 | 豆の独立監査 v007 対応（2026-10-21）

- `LIGHT_PROOFREAD` の「元稿allowedRanges内の文字から任意長の文字列を生成できる」権限膨張を防止。
- 元稿の隣接許可範囲を一つの許可島として扱い、元の字数に対して `min(8, max(2, ceil(original_length/4)))` UTF-16コードユニットの**小さな補正余裕**だけ認める。この余裕は増分ではなく確定稿の許可島の累積生存量に対する上限。生成文字の再編集でも増加しない。
- 語句編集の改行・段落生成は拒否。合法な全文の改行整形は `VISUAL_REFLOW` で実施できる。
- 1文字→602文字置換、範囲境界での602文字挿入、生成文字を再編集しての増幅を拒否。通常の一文字訂正・短い句読点挿入・生成文字の再訂正は許可。
- 検証は原位置の追跡および元の許可範囲を保つ。これらの上限は**軽校正モードの契約**であり、`FINAL_EDIT` に適用しない。大幅な言い換えが必要なら本格編集経路へ変更し、設計・正本の権限検査も実施する。
- 既存335件＋新規9件。個別の攻撃再現・全回帰試験で344件の機械テストを実施。

## v001.38 | 豆の独立監査 v006 対応（2026-10-21）

- W6-01修復：固定スパンの先頭・末尾が `\n` / `\r` / `\r\n` の場合も、字句出自から元の位置を追跡し、固定スパン全体の完全一致を検証する。無関係な段落の合法なVISUAL_REFLOWを許可。
- 単純な文字列再検索・同文言の最初の出現位置への再バインドは行わない。v001.37の重複ロック・書記素境界保護は維持。
- 固定範囲内の改行変更、CRLFの半端な境界、固定範囲内の改行挿入・削除は拒否。改行だけの固定範囲や、単独区切り行を端に含む曖昧な範囲は非identity整形時にfail-closedを維持。
- 追加9件（W6-01a/b/cの全工程通過、改行形式の変更拒否、正常対照）を含め、全335件を実行。実作品EP012/039は保存済みホスト出力の機械リプレイであり、新規文芸評価ではない。
- 正本・非canonical legacy 26ファイル・話レイヤーv28原文は不変。外部PATCH不要の完全統合Runtime候補。

## v001.43 | 独立耐久監査 v008 修復（2026-10-21）

- `VISUAL_REFLOW` の無視可能な区切りは **厳密に一行 `＊` だけ**。`\s*＊\s*` を認めず、半角・全角空白、タブ、フォームフィード、U+FEFFなどは語彙文字と同様に保存対象とする。
- `lexical()` と固定文言の原位置再結合用 `lexicalPositions()` を同じ条件へ変更。出自追跡、書記素境界、重複ロック、前後CRLF/LF改行は従来の保護を維持。
- 6件の不正文字注入は再整形時にSTOPし、納品本文を作らない。純粋な `＊` の追加/削除/移動、既存の装飾行の文字を保持した空行調整は通す。
- v001.39の344テスト＋新規13回帰で **357/357** をクリーン実行。これはコード/機械契約の検査であり新たな文学的品質証明ではない。
- 正本・旧legacyスナップショット・話レイヤーv28は非変更。採用待ちの候補。

## v001.43 | 独立耐久監査 v009 対応（2026-10-21）

固定された本文内の `＊` と、完全独立した表示区切り行 `＊` は役割が異なる。
受領時に本文内の `＊` がロックされた場合、`VISUAL_REFLOW` では字句序列に
加えて、同一字句ギャップ内の `＊` 出現について元の本文/区切り役割の並びを
検証する。区切りの追加/削除は許されるが、同数の出現で役割の並びが変わる
場合には出自を証明できないため `LOCK_REFLOW_STAR_ORIGIN_AMBIGUOUS` でSTOP。

これはすべてのUnicodeテキスト出自の証明ではない。ホストが供給した本文の
実世界での変更履歴はサインされておらず、曖昧な同記号編集は安全側に止める。
従来の軽校正の範囲制御・書記素境界・固定台詞保護・正常区切り追加を保持。


## v001.43 | LIGHT_PROOFREAD Unicode / newline protection (2026-10-21)

`LIGHT_PROOFREAD` checks permitted original UTF-16 coordinates **and** preserves
unalterable grapheme clusters that include any unauthorized original source code unit.
An insertion at an otherwise allowed zero-width boundary does not authorize
changing the neighboring unauthorized character's displayed grapheme (combining
voicing marks, variation selectors, emoji composition). The origin map and
bounded-length budget from v001.39 still apply to every successive edit.

LIGHT `EDIT_PATCH` cannot insert, remove or replace CR, LF, CRLF, U+2028 or
U+2029 paragraph separators; these layout operations belong to `VISUAL_REFLOW`.
New Unicode `Cf` formatting controls (including bidi overrides and joiners)
are not accepted via LIGHT `EDIT_PATCH`, to prevent remote visual effects.
Ordinary punctuation, legitimate substitutions, and authorized grapheme
extensions remain allowed. Substantial formatting and prose changes belong
to the appropriate distinct route, not a light proofread license.


## v001.43 | LIGHT_PROOFREAD / C0-C1 control-byte boundary

LIGHT proofreading is lexical, not an input channel for control characters.
An `EDIT_PATCH` transaction cannot mint, move or remove C0/C1 controls
(U+0000..U+001F; U+007F..U+009F), including terminal escape sequences.
A pre-existing control outside the edited slice remains untouched. An
exact-identity edit on a slice containing a pre-existing control can pass;
any attempted alteration involving that control must be escalated to a
separately authorized route. CR/LF, Unicode Cf and grapheme policies retain
their own pre-existing guards. This policy applies to new/light edits,
not a blanket stripping of the received prose or an assertion of terminal
execution. Formal canon adoption remains HOLD.


## v001.44 | FINAL_EDIT control policy and no-op semantics

By explicit policy approval, FULL edits can add ordinary fiction prose but cannot
newly author C0/C1 terminal controls or Unicode `Cf`/U+2028/U+2029 format
controls through `EDIT_PATCH`. Existing source controls are not silently removed;
CR/LF behavior remains unchanged, including lawful display reflow under `VISUAL_REFLOW`. Final delivery also
checks the original non-layout control sequence against the final body.

An identical `before`/`after` is not an edit; use `KEEP`, not an `EDIT_PATCH`.
`LIGHT_PROOFREAD` security checks remain in effect. No authoring workflow has
been added to this editor; creative 0-to-1 authoring needs a separate patch and
independent validation, not self-approval.


## v001.45 | VISUAL_REFLOW and active-control integrity

Reflow can change line breaks and exact standalone ＊ dividers, but never the
composition of the original visible Unicode grapheme units. Existing active
controls cannot acquire a new terminal/display sequence by editing surrounding
letters or merging lines; unrelated ordinary paragraphs and words next to an
unchanged ZWJ emoji remain editable. Forbidden changes end in STOP_UNSAFE_EDIT.
A separately specified authority is necessary for intentional terminal/control
compositions. CANDIDATE / NON-CANON.


## v001.46 | Host edit_id boundary

Untrusted edit IDs never become prototype mutators in dynamic edit-footprint ledgers. The special ID `__proto__` produces a normally sealed `STOP_UNSAFE_EDIT` event, with a valid snapshot hash and replayable audit trail. Ordinary labels remain usable in both FULL and LIGHT editing. The 17 bundled v014 tests confirm fail-closed behavior and preserve F13 regressions. This is a mechanical Runtime property, not literary certification.

## v002.3 | Divergent possibility map (opt-in)

Set `secondPassPolicy:"ADAPTIVE"` and `possibilityPolicy:"DIVERSE"` on `FINAL_EDIT`. After first-pass KEEP, the host must build a grounded, frozen possibility map (KEEP plus at least two materially different editing directions), compare potential gains and losses, then select A-E diagnostic lenses. The host can still choose KEEP, a local edit, full recomposition or an original technique. The map is **not** a rule that any particular path must be executed. Missing sources or unresolved comparison cause HOLD. See `source/SECOND_PASS_POSSIBILITY_EXPLORATION_CONTRACT_v001.md`.

v002.2 sessions remain bound to v002.2. With the new opt-in unset, v002.3 preserves the prior FINAL_EDIT route. This Runtime does not include a language model; genuine literary exploration requires the host to read manuscripts and sources. Machine tests prove protocol behavior only.

## v002.7 candidate | purposeful punctuation, dialogue marks and visual cadence

`FINAL_EDIT` now defaults to `SURFACE_JUDGMENT` after the two-pass edit loops. The editor must compare intentional KEEP with an actual alternative for each contiguous manuscript window, on both `STOP_AND_FLOW` and `DIALOGUE_AND_PAUSE` axes. Choosing `REOPEN` requires a grounded `PROSE_MOTION` issue and lexical EDIT_PATCH. A confirmed change invalidates the prior full-text presentation judgment; another full-body review is required before title, VISUAL REFLOW and delivery. There is **no automatic removal of 。** or arbitrary alternation of `「」`/`『』`. VISUAL REFLOW is still lexical-preserving. `surfacePolicy:'OFF'` is explicit backwards compatibility, not the default. Machine validation checks workflow evidence, not the quality of the resulting literary judgment.


## v002.9 candidate | external per-series display profile

`FINAL_EDIT` accepts `seriesId` plus `seriesDisplayLayer` (external; no built-in series identity). Shared `UNIFIED` quality is mandatory when a series is declared. The series layer has named display rules and optional approved-final text references; missing layer HOLDs rather than pretending series consistency. `DISPLAY_STYLE_AUDIT` binds every series rule/reference to the final manuscript and requires justified comparison. See `source/SERIES_DISPLAY_LAYER_CONTRACT_v001.md`. No fixed punctuation/blank-line quota; no plot canon from style examples. Existing no-series sessions retain the common display profile.

## v002.10 session transition
A v002.9 session cannot be resumed directly as v002.10: retain it and its original engine. Start a new v002.10 session from an explicitly chosen, byte-hashed episode body. Keep an externally verified predecessor SHA and record the transition in the one-episode continuity archive. No earlier edit is retroactively considered a v002.10 EDIT_PATCH.
