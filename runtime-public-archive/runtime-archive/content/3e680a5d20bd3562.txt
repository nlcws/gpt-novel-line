# TS90 v002.13｜統括文芸編集 Runtime（ホスト実務接続）

修正刃さま。v002.12.1のクリーン版を基点に、文芸作業と機械作業を分離した改修版。編集責任や到達値の目標は維持する。旧READMEは `docs/README_v002_12_ARCHIVED.md` に原バイト保存し、履歴としてのみ参照する。現行命令ではない。正本の採用・差替え、v003への昇格は実施していない。

## 起動

Node.js 20以上、外部依存なし。ZIPを通常展開してルートで実行する。

```bash
npm run verify:package
npm run verify
npm test
npm start
```

`npm start` は本文を生成せず `WAIT_FOR_RECEIVABLE_TEXT`。起動資料は `manifest.json` / `src/program.js` の同一 `BOOT_READ_ORDER` を順に実読する。機械検証を資料読解の代わりにしない。生の資料・本文・個別話のセッションは外部入力であり、本体に混入しない。

## 編集方針・現行既定

- 最も高い作品価値を実現すること。原稿は材料であり、最小変更・低リスク・削減率・改稿率は目標でない。KEEP、局所改善、再構成、全面改稿を根拠により選択する。
- 確定した世界・人物・事実・因果・連続性・ユーザー固定条件を守る。編集技法と正本権限を混同しない。意図的な文学的損失（熱・声・レイヤー効果・読者推測）は具体的な交換利得と根拠を示し、責任を持って受容できるが、未記録損失や全体劣化・新矛盾・因果や連続性の喪失はrollback/HOLD。
- `FINAL_EDIT` の既定は `sourcePolicy:AVAILABLE_ONLY`、`continuityScope:AVAILABLE_SCOPE`。話PACKがないこと自体は停止条件でない。外部正本がなければMANUSCRIPT_ONLY、外部設計目標・事実を捏造せずINTERNAL_ONLY、未提示正本・シリーズ整合はUNVERIFIED。
- `STRICT_PACK` では USER_LOCK / WORK_PROFILE / WORLD_AXIS / CHARACTER / READY / V2 / EP_LAYER / CROSSCHECK / FROZEN が必須。原則として前後話も必須、明示EPISODE_ONLYの場合は除く。SERIES_CONTEXTは前後話必須。追加requiredSourceKindsは常に必須。提示された全実体資料を読む。
- 常備v28マスターの既定ON。話PACK有無にかかわらず実読の上で適用。EP_LAYERがなければ本文根拠のv28 prose plan、提示時は権限のある明示layerContract（native binding manifest実体対応も可）を照合。欠落したエピソード固有条件を推測しない。明示的で許容されたOFFのみ例外。
- 第二次校正は `secondPassPolicy:ADAPTIVE`、`possibilityPolicy:DIVERSE` が既定。可能性比較、A-E診断の根拠ある選択と監査を行う。編集量のノルマでない。明示OFFの互換挙動は個別契約参照。
- `surfacePolicy:CONVERGED`、`displayPolicy:UNIFIED` が既定。語句・句読点・有意な空白も文芸判断の対象、変更はEDIT_PATCH。VISUAL_REFLOWは改行と許容された独立区切り行だけ。外部シリーズ表示層が指定される場合は宣言規則・根拠資料を検証、UNIFIED必須。
- `literaryAutonomyPolicy:REQUIRED` はFINAL_EDITで必須。選ばなかった有力な方法の実際の試作（全文または抜粋）と最終本文SHAに結び付く最大価値責任記録を要する。文芸最終PASSはホスト編集長が自ら判断し、ユーザーに仕事を返さない。ユーザーは最終採用者。

各詳細は必読のsource契約、現在のpendingActionを参照する。旧版導入時の宣言を現在の既定や版識別子として再適用しない。

## 実行入口

実務の推奨は workbench CLI（source/HOST_WORKBENCH_CONTRACT_v001.md を実読）。requestと完全イベント履歴をjournalへ保存し、現在の作業をpacketとSHA指定の全文材料で受け取る。本文参照、座標・ハッシュ・差分組立・封筒を機械に委任し、編集者は実読・診断・文学的選択・実際の比較・改稿・判断に専念する。従来API/CLIも維持。

```bash
node src/workbench-cli.js start request.json /absolute/workdir
node src/workbench-cli.js submit /absolute/workdir response.json
node src/workbench-cli.js deliver /absolute/workdir /absolute/outputdir
```


`intent`: BOOT / CONSULT / DIAGNOSE_ONLY / LIGHT_PROOFREAD / FINAL_EDIT / TITLE_ONLY。FINAL_EDITだけがCONVERGED_FINAL_EDITOR。曖昧な依頼はWAIT_FOR_EXPLICIT_INTENT。本文はbody、対象はepisodeId、保持核はcoreToKeep（MANUSCRIPT_ONLYのAVAILABLE_ONLY例外あり）。

外部資料は `sources: [{id,kind,status,text,sha256,episodeId?,claims?}]`。MACHINE_BYTES_PRESENTはバイト実体、HOST_ATTESTED_READはホスト読了の申告。layerContractは source / activation / bindingManifest / items。EP_LAYERが明示契約の出典であり、Markdownから抽出する場合は実読して出典に結び付ける。

```js
import {createEditorSession, resumeEditorSession, validateEditorSession} from './START_HERE.js';
const session = createEditorSession(request);
// pendingActionの全文・根拠・expectedEvidenceをホストが読んで実作業し、結果を返す。
const next = resumeEditorSession(session, hostResult);
validateEditorSession(JSON.parse(JSON.stringify(next)));
```

元稿baseline、未確認candidate、再検査済confirmedを分ける。SOURCE_PRECHECK → WHOLE_TEXT_SCENE_MAP → 全文監査・必要編集・全文再検査 → 第二次校正 → 表現判断 → タイトル・表示整形 → 必要な再アンカー → 最終文芸判定・終端監査。具体的な進行・条件はpendingActionが示す。HOLD/STOPを偽の成功に変更しない。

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

資料不足は資料を加えた新requestで受領。反復上限はHOLD、明示的延長が可能。語句・句読点・有意な空白の改変はEDIT_PATCH、改行整形後にSHAが変わればPOST_REFLOW_EVIDENCE_REBIND。成功セッションのみ検証済み成果物をdeliverできる。

## 判定と信頼境界

- SUCCESS_RUNTIME / RUNTIME_EVIDENCE_PASS：機械による終端証拠検証。
- FINAL_EDITOR_PASS_HOST_JUDGMENT：編集長ホスト本人の最終文芸判断。
- FINAL_EDITOR_PASS_HOST_ATTESTED：別reviewerId・本文SHA対応のレビュー実体によるホスト申告。本人性は未認証。
- GROUNDED_SELF_RECHECK：根拠ある自己再検査であって独立評価ではない。
- UNTESTED：未実施。盲読未実施はUNTESTED。

LLMを内蔵しない。自然言語の読解・判断・実際の編集はホスト責務。機械は資料読了の意味的正しさや完全整合、文学的優越、作者不明性を証明しない。セッションはHOST_INTERNAL_NON_CRYPTOGRAPHIC。SHAとリプレイは整合性検証であり、悪意あるホストへの署名認証でない。終端前artifactと成功後deliveryのSHA・状態を区別する。

## 版と履歴

旧v001.25の26ファイルはlegacy/にバイト保全。明示legacy入口だけで使用する。旧成功は新版の成功に昇格しない。v28原文も同一バイト。v002.12を含む過去版の保存セッションは元版で継続し、新版への無言移行や証拠の再ラベルを行わない。v002.13で再実行する場合は確定した元入力から別sessionとして実行する。

履歴はCHANGELOG.md、docs/README_v002_12_ARCHIVED.md。過去版記録は非アクティブ。v003への昇格は現行モデルでの改善余地を検討する別判断であり、この修正で変更しない。
