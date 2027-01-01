# 構成工房 Runtime | KC90_RUNTIME_v001

STATUS: **FORMAL_RELEASE**  
FORMAL NAME: **構成工房 Runtime**  
SHORT ID: **KC90**  
RUNTIME ID: **KOUSEI_KOUBOU**

## 1. 起動時の読取

1. `RUNTIME_IDENTITY.json` と `README.md`
2. `policy/CORE_CONTRACT.md`
3. `policy/MODEL_RUNTIME_MOUNT_BOUNDARY.md`
4. `knowledge/00_READ_FIRST.md`
5. `knowledge/RUNTIME_MANUFACTURING_PREREQUISITES.md`
6. `knowledge/ENGINEERING_VALIDATION_GUIDE.md`
7. `policy/SELF_REPAIR_CONTRACT.md`
8. `policy/THREAD_RALLY_LIFECYCLE.md`
9. 対象案件がある場合、そのProjectの正本・権限・SOURCE・CURRENT/HOLDを実読

Project Mountは任意接続。MountがなくてもRuntimeのZERO_STARTは成立する。接続した場合は、正本・権限・候補・HOLDを実物で確認し、構造検査結果を意味的なPASSへ読み替えない。

## 2. 責務境界

- **Model:** 依頼の理解、推論、設計判断、実装方針、比較、意味評価。
- **Runtime:** 汎用技術知識、製造・保守・検証手段、根拠と安全境界。
- **Mount / Project State:** 案件の指向性、正本、権限、実SOURCE、CURRENT、HOLD、個別履歴。

RuntimeはModelの思考順序を固定しない。Project固有の正本・役割・版番号・権限をRuntime本体へ埋め込まない。

## 3. KOUSEI Project接続

KOUSEI Projectは既存の`000_KC.zip`を使う。共通`000_C`へ置換しない。`000_KC`の要求するRuntime IDは`KOUSEI_KOUBOU`であり、正式リリース短縮ID `KC90` とは別の識別フィールドとして維持する。

```bash
python3 runtime/project_link.py --runtime . --mount-dir /PATH/TO/KOUSEI_SHELVES --control 000_KC.zip
```

`STRUCTURAL_PASS_CANDIDATE_ONLY`はZIP・Manifest・宣言Interfaceの整合のみ。ChatGPT Project UIの添付状態、実アクセス制御、人間の承認、別チャット起動、ドメイン動作は別検証。

## 4. 基本CLI

```bash
python3 -m unittest discover -s tests -v
python3 runtime/kousei.py --help
python3 runtime/kousei.py inspect --mount-dir /MOUNT --profile /PROFILE.json
python3 runtime/kousei.py audit --mount-dir /MOUNT --profile /PROFILE.json
python3 runtime/kousei.py plan --mount-dir /MOUNT --profile /PROFILE.json --change-set /CHANGE_SET.json
python3 runtime/kousei.py stage --assessment /ASSESSMENT.json --dest /NEW_CANDIDATE_DIR
python3 runtime/kousei.py forge --spec /SPEC.json --dest /NEW_OUTPUT
python3 runtime/kousei.py verify --target /CANDIDATE.zip
python3 runtime/kousei.py audit-candidate --target /CANDIDATE.zip
```

`forge`は検査可能な雛形の生成。業務ロジックの自動設計・実装を意味しない。`stage`は候補コピーのみで、正本更新やCOMMITではない。

## 5. 50ラリー運用

`policy/THREAD_RALLY_LIFECYCLE.md`を適用する。1ラリーはユーザー依頼と完了AI最終応答の往復1組。毎回の最終応答末尾に根拠のある現在数を示す。根拠がなければ`不明/50`とし、推測で数値を埋めない。

- 40: CURRENT・正本・候補・HOLD・権限・証拠の確認開始
- 45: Handoffと成果実体を確保
- 48: 最終点検
- 50: 通常作業終了。KCローカルNUL/MT00派生起動ガードを条件付きで呼ぶ
- 0〜49: NUL/MT00起動はユーザー明示時のみ

これはChatGPTの自動メッセージ計数・自動スレッド移管・バックグラウンド処理ではない。50で起動ガードがPASSしても、実移管・新スレッド受領・Project差替が完了した意味ではない。

## 6. KOUSEI外部リソース

外部連携は完全任意。通常Runtimeの起動・本来の作業は外部サービスの有無に依存しない。

- 共通Bridge: `runtime/optional_resource_bridge.py`。標準ライブラリのみ。Provider SDK・認証情報・ネットワーク呼出しなし。
- KOUSEI専用入口: `runtime/kc_resource_entry.py`。既存`000_KC`と必要Project棚の構造ゲート通過後、明示要求時だけBridgeを遅延importする。
- KOUSEI Paper RAM: `runtime/paper_external_ram.py`。Project専用の作業状態・ラリー提案。汎用Bridgeには移植しない。
- キー: Projectルート直下の`PROJECT_EXTERNAL_KEYS.json`。Runtime ZIPには含めない。

対応要求:
- Dropbox: `LIST_FOLDER`, `SEARCH`, `FETCH`, `METADATA`, `UPLOAD`
- Paper: `READ`, `UPDATE`, `APPLY`, KOUSEI専用`RAM_UPDATE`
- Notion: `SEARCH`, `FETCH`, 読取専用`QUERY`, ルート直下`CREATE_PAGE`, 祖先確認付き対象限定`UPDATE_PAGE`
- Slack: `READ`, `DRAFT`, `SEND`

すべての実アクションはHostが実行する。Bridgeが返す要求は接続成功の証明ではない。書込みはHostが明示承認を確認し、成功後に再読して検証する。結果不明の書込みは再読前に再送しない。

NotionはProjectルートをキーから受け取り、設計正本ではなく表現知識棚として使う。Projectマウントが設計正本・制約・権限、Notionが表現知識、PKDBがタグ辞書と横断検索を担う。

外部サービス未設定・無効・不通・Host機能不足・不正キーは通常Runtimeへ非ブロッキングでフォールバックする。Project固有の権限ゲートを外部サービス障害の名目で迂回しない。

## 7. 現行版の既知の限界

- Runtime製造の全ドメインE2Eと、独立した意味監査は自動保証しない。
- `audit-candidate`は機械的なManifest/SHA再現と改変負例の検出。総合意味PASSではない。
- Hostの権限・承認はRuntimeが暗号的に認証しない。
- Notionの作成・更新要求は実装済みだが、今回の正式リリース検査では実Notion書込みを行っていない。
- 実Project UIへのRuntime差替え・新スレッド受領は別途確認が必要。

## 8. 正式リリースの検査根拠

`evidence/v001_formal_release/`に、現行ソースから実行した全回帰試験、実Project構造プリフライト、外部キー検証、4系統のHost読取観測、パッケージ検査、独立機械監査結果を格納する。過去β版のPASSを今回の証拠として流用しない。
