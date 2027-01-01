# 構成工房 Runtime β v003 | G-001 Plan/Stage来歴再照合

STATUS: EXECUTABLE_BETA_CANDIDATE / NOT_ADOPTED / NOT_INSTALLED
SOURCE: v007直マウント内Runtime β v002。v007を直接改変せず候補枝で修正。

## 差分
- `runtime/kousei.py`: `plan_binding`の生成。profile/changesetのSHAとパス、現行全棚と参照資料のscan SHA、assessment SHAを結合。`stage`開始時の再読・計画再評価・比較を必須化。
- `tests/test_kousei.py`/`tests/test_forge_and_audit.py`: 既存stage正例に現物profile参照を供給し、既存の実行意味を保持。
- `tests/test_plan_stage_provenance.py`: G-001正常/負例17件を追加。
- `README.md`, `START_HERE.md`: 実装能力と、承認認証未実装の境界を説明。
- `evidence/v003/`: 実行試験と再現方法を記録。

## 互換性
- 通常CLI入口の引数は変更なし。
- profileファイルのないメモリ専用plan、または旧`plan_binding`なしのv002計画JSONはstageでSTOP。再planが必要。既存棚の読み取り・監査・forge機能は変更しない。

## 検収
- β v002既存41試験 + G-001追加17試験、合計58件のローカルunittest PASS。
- 参照の最新性や意味品質、ユーザー本人の承認、Project起動・永続更新、外部Runtimeの統合試験は未検証。
- `stage`出力は候補コピー。マウントやPKDBへの書き込みはしない。
