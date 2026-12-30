# β v001 → β v002 変更差分

STATUS: USER-AUTHORIZED SELF-MODIFICATION CANDIDATE, NOT ADOPTED.

- KEEP: `inspect`, `audit`, `plan`, `stage`, 既存ポリシー・参照原文。
- ADD: `forge`（Runtimeの起動/検査雛形候補、Project棚の論理構成候補）。
- ADD: `verify`（Manifest/SHA/ZIP検証）、`robustness`（別所有監査規約の原文検査と構造の別実装検証）。
- HARDEN: ZIPのWindows絶対パス・symlink・過大サイズ検出、stage前のsource/candidate変化検出。
- KEEP SEPARATE: ROBUSTNESS AUDIT v002の原文ZIPは `integrations/` にバイト保持し、本体へ自然言語規約を同化・書換えしない。
- SAMPLE ONLY: Project例の棚構成は外部profileにだけ記載。
- NOT IMPLEMENTED: ドメインに固有の業務コード自動実装、独立AI監査の自動実行、外部COMMIT、DB書込、Rootマウント差替。

## v002 検収

41/41回帰PASS。6棚構造PASS。ルーティングWARN 12件。独立構造検査PASS、総合品質UNVERIFIED。元の棚と制御正本には未反映。
