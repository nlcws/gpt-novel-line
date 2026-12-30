# PRE TURN GATE CONTRACT v003

1. 本Gateは `PATCH_ACTIVE_ATOMIC_COLOAD` latchが正当に成立した後にのみ有効化する。
2. latch成立には、DS90 RuntimeとPatchが同一ユーザーターン / 同一attachment batchで新規投入されている必要がある。
3. 過去ターン・既存mount・履歴上のartifactを組み合わせてlatchを生成してはならない。
4. atomic delivery evidenceが不明ならGateを実行せず `PATCH_INACTIVE_ATOMIC_EVIDENCE_REQUIRED`。
5. 本Gateは、同時投入された互換DS90 Runtimeの標準TURN_GATEの前に一度だけ評価する。
6. `ALLOW_DS90_PUBLIC_WRITING` の場合、active roleはDS90のまま。PW90/TS90 handoffへ変換しない。
7. `HANDOFF_PW90` / `HANDOFF_TS90` はDS90本体の既存専門境界へ渡す。
8. `PASS_TO_DS90_BASE` は入力を改変せず同時投入されたDS90 Runtimeへ渡す。
9. `STOP_AMBIGUOUS_TEXT_TARGET` は対象種別を推測せず停止する。
10. 本GateはSOURCE authorityを書き換えない。
11. 本Gate自身に永続化権限はない。
12. Patch単体、Runtime単体、non-atomic delivery、BASE mismatchでは本Gateは実行対象にならない。
