# v002 local acceptance evidence

- Input archive SHA: `INPUT_ARCHIVE_SHA256.json`。
- 実棚の構造検査: `MOUNT_INSPECT.json`（PASS）。
- ルーティング文書上の版番号参照: `MOUNT_ROUTING_AUDIT.json`（WARN 12）。固定依存かどうかは未確認。
- 候補RuntimeとProject構造生成: `FORGE_RUNTIME_SMOKE.json`、`FORGE_PROJECT_SMOKE.json`。
- 雛形ZIPの検証: `FORGE_RUNTIME_VERIFY.json`（STRUCTURAL_PASS）。
- 外部監査規約を読み込んだ別実装の構造検査: `INDEPENDENT_STRUCTURAL_AUDIT.json`（structural PASS / overall UNVERIFIED）。
- 全41試験: `UNIT_TEST_RUN.txt`。
- β v001 の以前の証拠は `../v001_reference/` に隔離。v002 PASSとして転載しない。
- 元マウントZIPを更新していない。実行はチャット内ローカル環境に限る。
