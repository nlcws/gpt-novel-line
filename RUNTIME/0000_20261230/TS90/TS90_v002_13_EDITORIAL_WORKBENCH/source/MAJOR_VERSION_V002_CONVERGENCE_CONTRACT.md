# TS90 v002｜収束・再現・昇格ゲート

STATUS: CANDIDATE / NON-CANON. 正本差替えなし。

本節はv002.0へのメジャー移行時の契約。2.0.0は当時の識別子であり、現行版識別子はsrc/program.js、manifest.json、package.json、registry.jsonを参照する。

## 変更の範囲

- v001.46で収束した編集/証拠/差分/終端の契約を維持し、0→1の文章生成能力は追加しない。
- JSONとして受理できるrequestでの未認識`intent`は`STOP_EVIDENCE / UNKNOWN_INTENT`として、`snapshotSha`を持つリプレイ可能なセッションを返す。
- そもそもJSONデータとして信頼境界へ取り込めない入力（nullや配列、循環/Proxy/関数を含む入力など）は、セッションを偽装せず境界拒否扱い。無効セッションを`SESSION_VALID`と名乗らせない。
- Runtime major versionは`ts90-v002-converged-final-editor`、package semverは`2.0.0`。`TS90_CONVERGED_SESSION_v001`/`TS90_CONVERGED_HOST_ACTION_v001`は**構造変更がないためスキーマ名を据え置く**。schemaとruntimeVersionは独立した識別子。
- v001.46から持ち越したJSONセッションやaction envelopeを、黙ってv002のセッションとして受理しない。旧版の継続が必要なら旧Runtimeで完了する。v002へ移す場合は新requestとして受領し直し、旧証拠を改竄しない。

## 正本昇格の条件

1. legacy26と話レイヤーv28のバイト同一性、Manifest/ZIP整合性を検証。
2. Runtime同梱全試験、`verify`、`verify:package`、ZERO_STARTを単独ZIPから再実行。
3. v001.46既知境界とv002新規異常経路の正常/異常対照を再実行。
4. 保存済みEP012/EP039の機械リプレイは、**文学評価ではない**ことを明記し、PASSを混同しない。
5. 外部独立監査とユーザーによる明示的な正式採用判断まで `TMP_` を維持。

## 追記について

このRuntimeはホストが判断した自然言語の品質を自動証明しない。ストップ/ハッシュの意味はローカル実行とデータの再現性であり、悪意あるホストに対する電子署名ではない。
