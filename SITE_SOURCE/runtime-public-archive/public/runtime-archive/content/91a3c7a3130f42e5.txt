# βv004 候補 | Runtime と Project Stateの分離

- v008一体型ZIP (Runtime βv003) をSOURCEとして構造移植。実行基盤 `runtime/kousei.py`, `forge.py`, `robustness.py` は**バイト不変**。
- 汎用RuntimeパッケージからProjectのCURRENT、個別判断・対象の育成記録とHandoffを分離。
- 研究001〜005を含む歴史的参照知識は、Runtime本体ではなく接続ProjectのKG内に原文保全。現在正本として使わない。
- `runtime/project_link.py` を汎用Project接続の構造検証用に追加。KC/KG/KB/KV/KH固有名はRuntime側に固定しない。
- `000_KC`, `021_KG`, `022_KB`, `024_KV`, `028_KH` は別ZIP。新規Project棚を変更するものではなく専用Projectの候補。
- v008原文ZIP全量はKGの`ARCHIVE/`内へ履歴として保全。E2E・外部採用はUNVERIFIED。
