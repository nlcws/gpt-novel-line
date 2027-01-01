# 豆（ROBUSTNESS AUDIT v002）製造監査接続 | 汎用技術契約

STATUS: CURRENT_RUNTIME_AUDIT_CONTRACT / 機械的な別コード経路による反証。意味監査はModelが別途担当。

## 役割

- 原本: `integrations/ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip` を一切変更しない。判定原則の所有元。
- 構成工房本体: `forge` は構造雛形の生成手段。製造・検証を完了したと自称しない。
- 実行ゲート: `manufacture` は `forge` → 別監査コード `audit_candidate` → 意図的改変負例 → 監査台帳作成を一続きで行う。
- 事後検査: `audit-candidate` は任意の候補ZIPを読取専用で検査し、提出済みPASSの再現と反証を試す。
- Model: 機械検査を越える意味・能力・権限・Host起動は案件別に調査する。Modelの思考手順を固定しない。
- Mount: 案件固有の受入条件・正本・権限・CURRENT・未解決を保持。Runtimeへ吸収しない。

## 監査判定

- `DETECTED`: 独立に生成した改変ZIPが対象Manifestで拒否される。**対象が安全という意味ではない**。
- `MISSED`: 改変ZIPを検出できなかった。HOLD。
- `AUDIT_FAILURE`: 試験自体の異常。HOLD。
- `UNVERIFIED`: 資料・Host・意味・権限など確認不能。
- 構造不一致: FAIL。構造整合は意味的な総合PASSではない。
- `HOLD_IMPLEMENTATION_REQUIRED`: 雛形の機能が未実装。必ずHOLD、正式納品判定は不可。

`audit_candidate` は同一Host上の**別コード経路**であり、独立したモデル人格・独立機関・セキュリティ境界ではない。改変反証の対象はManifest/SHAで、業務コードの正しさは証明しない。ZIPの中にある未知のコードは監査器から自動実行しない。

## 標準コマンド

```bash
python3 runtime/kousei.py manufacture --spec examples/forge_runtime_spec_example.json --dest /tmp/new_manufacture
python3 runtime/kousei.py audit-candidate --target /path/to/candidate.zip
python3 runtime/kousei.py robustness --target /path/to/candidate.zip --audit-runtime integrations/ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip
```

`manufacture` は書込み先を新規作成し、実体候補と `INDEPENDENT_AUDIT_REPORT.json` を生成する。正本やマウントの変更はしない。

## 受入判断の追加ステップ

1. 実装者Modelが対象のSOURCE/要件/Hostを実読し、業務ロジックと対象別試験を設計・実装する。
2. 機械検査PASSと独立監査の反証結果を照合し、旧PASSが今回の現物に成立するか確かめる。
3. 必要な意味・実Host E2E・権限・受入条件を実測。別の観点で検証し、証拠を残す。
4. 未検証・失敗・監査の実害ある見逃しはHOLD/FAILのまま。正式採用は所有者の別決定。

## 対象別制約

- `manufacture` の生成物は`forge`が作る**雛形**。Modelが実装した専門Runtimeの自動製造・実案件E2E達成を意味しない。
- 自動で作れた候補数やテスト件数は完成度と同義ではない。
- 汎用の反証技術をRuntimeに、案件固有の監査記録は接続Mount（KG/KV/KH）へ保存する。

## 終了コード

`audit-candidate` と `manufacture` はHOLD/UNVERIFIED時、候補ZIPと監査報告を生成できても**終了コード2**を返す。これを実装失敗と混同せず、後続自動工程が候補を承認済みと扱わないための制動とする。コマンド正常終了と正式検収PASSを同一視しない。

## Package manifest compatibility
Root or single-wrapper `MANIFEST.json` / `updated_manifest.json` are supported when records declare relative path, SHA-256 and bytes. Embedded reference manifests are not package manifests. Directory entries are checked for path safety but are not file coverage records. Unknown formats remain HOLD at release gate.
