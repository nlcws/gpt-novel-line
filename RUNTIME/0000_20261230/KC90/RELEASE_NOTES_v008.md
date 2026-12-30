# 構成工房 βv008 候補: 豆の製造監査ゲート

- 既存Bean v002原本ZIPのバイト列を保持して、製造候補への独立機械監査呼出しを追加。
- `runtime/robustness.py`: ルート直下`MANIFEST.json`を無検査で構造PASSとしていた見逃しを修正。
- `runtime/audit_gate.py`: 偽造PASS再照合・改変負例の検出/見逃し区別・HOLD処理を追加。
- `runtime/kousei.py manufacture`: forge生成の後、必ず監査を呼び、候補と監査台帳を別出力。
- `runtime/kousei.py audit-candidate`: 手元の候補を再監査。未知コードは自動実行しない。
- 既存Project棚（KC/KG/KB/KV/KH）は変更しない。50ラリーおよびヌルの契約は維持。
- 意味的な検証、実案件E2E（G-002）、外部Hostでの独立検証、正式採用は未実施。
- CLI監査がHOLD/UNVERIFIEDのまま終了コード0を返さないよう制動。
