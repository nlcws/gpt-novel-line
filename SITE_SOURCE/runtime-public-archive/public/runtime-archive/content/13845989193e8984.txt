# 構成工房 Runtime βv005 | 50ラリー運用の本体内実装

STATUS: EXECUTABLE_CANDIDATE / UNADOPTED
SOURCE: マウント済み `KOUSEI_KOUBOU_RUNTIME_BETA_v004_CANDIDATE.zip`。原本は変更せず派生。

- `policy/THREAD_RALLY_LIFECYCLE.md` を追加。毎回応答末尾にラリー数を表示し、40/45/48/50で移管ゲートを適用。カウント不明の早期移管を明示。
- `runtime/rally_counter.py` を追加。CLIで明示入力カウントの閾値判定、外部Project領域でのカウント保存、重複イベント抑止、未知・再照合をサポート。
- `tests/test_rally_counter.py` を追加。各境界、50の上限制動、スレッド間の誤継承、重複応答、履歴不明などの負例を検査。
- `RUNTIME_IDENTITY.json` / `START_HERE.md` / `README.md` / `policy/CORE_CONTRACT.md` に起動導線・本体規約を反映。
- 既存4本のruntime Pythonおよび4本のテスト、旧統合監査ZIP、参考資料は無変更。KC/KG/KB/KV/KHと他Runtimeは変更なし。
- 生成ZIPのManifestと解凍後の回帰試験を再確認する。CLIがChatGPT内の会話数を自動取得したり自動移管するものではない。
