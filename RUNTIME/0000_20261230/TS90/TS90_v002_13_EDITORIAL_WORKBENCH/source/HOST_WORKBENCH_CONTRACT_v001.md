# TS90 v002.13 | ホスト実務接続・常備レイヤー・機械証拠

## 責任の分離

現行の目標は最高到達値・実際の比較・文芸最終責任・正本保護であり、改修で低減しない。Runtimeは計算機であり、LLMを内蔵しない。ホストが本文と根拠資料を実読、作品の成立条件を抽出、診断、選択、実際の試作と編集、全文再読、リスク・損失の判断を行う。機械は文字位置、SHA、差分組み立て、封筒、履歴、本体との整合を処理する。読了・判定・比較・必要な編集を機械の既定値で代用しない。

## 話レイヤーマスター

常備 `話レイヤー_v28_AI_NATIVE_CURRENT.md` はv28の実体・同一SHAを保持する。FINAL_EDITでは話PACKの有無を問わず原則ON。ホストはmasterLayer材料を実読してSOURCE_PRECHECKに自らv28ReadShaを提示する。取得済みSHAだけで読了を自動生成しない。

- 話PACKなし：内部稿のみ、あるいは提示された一部の資料の範囲で、本文のSURFACE/PRESSURE/ROUTINGを含む v28 prose planを自ら選び、全文監査で効果を確認する。架空の設計・話固有指定・正本を創作しない。全資料不在でも編集作業は可能。
- 話PACKあり・当該話layer指定なし：常備マスターを本文・実在する設計目的に合わせて適用する。
- 話PACKあり・当該話layer指定あり：従来JSON契約、または下記native契約を実体照合する。選択されたenabled_layersを効果・技法として、常備マスターの定義で解釈する。未選択を自動有効化しない。選択された技法を変える場合は設計目的・損失・改稿根拠の既存SUPERSEDEDゲートを用いる。物語条件は上書きしない。
- 明示OFFは既存の権限と理由でのみ。提示された破損・矛盾した選択を「話PACKなし」と見なして隠さない。単なる欠落は権限を捏造せず、必要範囲を正直に示す。

## Native binding manifest受領

従来の明示JSON layerContractを維持。さらに `buildNativeLayerContract({episodeId,sources,manifestSourceId,applicationSourceId,bases})` で実体から構築する。入力の両資料はEP_LAYERで別ID、manifestのepisode_idとrequest.episodeIdは完全一致。manifestのusedAsReadSubstitute/usedAsStorySource/dynamicOverlay/autoInsert/profileActivatesはいずれも明示false。MDの一つの `## Runtime Application` 下に、enabled_layersと完全一致する明示snake_caseキーを要求。各キーとそのインデント配下の実体アンカーをexpectedEffectとして用い、シソーラス変換、未指定値補完、架空のbindingを作らない。ホストは項目ごとにdesign basisを実読して `bases:[{id,basis:{sourceId,anchor}}]` を選ぶ。関係の意味はホストの責務。機械はその実体と権限、原manifestとMDからの再導出同一性を毎回照合する。元資料の代わりに合成JSONを登録しない。MDのヘッダーがactivation_mode、writer_rule、dynamicOverlay、autoInsert、profileActivates、writer_filterを明示する場合はmanifestとの矛盾を停止する。native EP_LAYER requirementのsourceは該当item.selectedと完全一致を要求する。

## ホスト実務インターフェース（既存API併存）

旧create/resume/validate等は引き続き使える。CLIのworkbenchは新規外部作業ディレクトリを引数で指定し、Runtime本体に個別作品を混入しない。

```bash
node src/workbench-cli.js start request.json /absolute/workdir
node src/workbench-cli.js packet /absolute/workdir
node src/workbench-cli.js preview /absolute/workdir response.json
node src/workbench-cli.js submit /absolute/workdir response.json
node src/workbench-cli.js status /absolute/workdir
node src/workbench-cli.js pause /absolute/workdir USER_PAUSE
node src/workbench-cli.js continue /absolute/workdir
node src/workbench-cli.js extend-budget /absolute/workdir 2
node src/workbench-cli.js report /absolute/workdir
node src/workbench-cli.js deliver /absolute/workdir /absolute/outputdir
```

journal.jsonは元request・完全なevents・版・再構成snapshotSha・journalShaを保存する。derived stateを保存して権威にしない。再開時に同じ状態を全リプレイし、snapshotShaを検証した上で一回だけ次eventを適用する。元の全文スナップショットからのmakeEditorJournalは現行版で検証済みのもののみ。過去版のセッションは元版で再開し無言移行しない。journalの証拠は省略・置換されない。署名や独立性証明ではない。

packet.jsonは現在pendingActionと同じID/inputSha/packetTokenを持つ機械的な作業ビュー。全文、資料、長い引用は `materials/<sha256>.txt` に実体化され、同じバイトの資料は一回だけ書き出す（ID/権限は別）。同じ材料でも当該段階で必要な実読・再読を省略してよいという意味でない。preparedArtifactも終端時に読む。古いpacketや別sessionの応答、改変materialは拒否する。長文の参照先を読まずにpacketだけで判断しない。

応答は `{"schema":"TS90_HOST_SUBMISSION_v001","packetToken":"packetの実値","output":{...}}`。outputは既存action契約の意味的フィールド。必要な読み、判定、理由と実際のテキストはすべてホストが明示する。次の記法は機械計算に限る。

- `{"$anchor":{"scope":"CURRENT","quote":"実在する一意の引用"}}`。重複はoccurrence（1始まり）を明示しない限り拒否。BASELINE / CONFIRMED / SOURCE（sourceId明記）も可。正確なstart/end（UTF-16、quote任意）も可。from/toは一意な引用境界（引用の先頭、toは排他的）、from:0 / to:"END"を使える。曖昧・範囲外・サロゲート境界を拒否。anchorの存在だけで意味的根拠を証明しない。
- `{"$bind":"bodySha"}` 等、packet.bindingsの機械値。 `{"$bind":"body"}` は現行本文そのもの（無改変リフローなど）。v28ReadShaは実読した後、ホストが明示してbind可能。
- source readsはホストがsourceId/status:HOST_ATTESTED_READ/noteを明示し、byte SHA、全文長、start/endは機械計算する。
- EDIT_PATCHはホストが各編集のsource_anchor、after、issueId等を提示。Runtimeがbefore/final_anchor/全文/両SHAを組み立てる。既存の実編集ゲートを全適用する。語句の変更は勝手に行わない。
- 既存出力に必要な本文SHA、比較元SHA、assignment/window SHA、既に宣言済み条件expectedEffect等だけを補う。既に指定された値が異なれば拒否し、上書きしない。選択、判定、候補・理由、カバレッジ、残渣、preservedCore、読了申告は自動生成しない。試作の実テキストからSHAを計算しても試作自体は創作しない。
- previewは同じ検証で状態を計算するだけでjournalを書き換えない（文芸実施や正式PASSの代用ではない）。submitだけが実際の履歴を保存する。組み立て不良は未受理として応答を修正できる。受理したSTOP/HOLDは成功扱いにしない。

## 再試作・表示

抜粋試作が試作元アンカーと同一、全文試作が比較元または最終本文と同一なら試作として認めない。異なる文章の存在と比較範囲の真正な結合を検査するが、文学的有効性はホスト判断のまま。表示整形が複数回になっても、最初の文芸判断本文からの検証済みlexical連鎖を維持する。同一の閾値・硬性フラグを維持。アドバイザリだけを失格理由にしない。

品質・採用・独立評価の表示は従来どおり。機械PASSに文学的な優越・盲読完了・未提示正本確認を混ぜない。

CLIの更新中は作業ディレクトリの .workbench.lock で排他する。異常終了時に残ったロックは、当該プロセスが終了したことを確認してからのみ手動で解除し、journalを再検証する。
