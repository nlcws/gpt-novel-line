# 構成工房 Runtime βv006 : 50ラリー条件付きヌル起動

STATUS: UNADOPTED CANDIDATE
- βv005の50ラリー計数はそのまま維持。50ラリーの報告にKC側のMT00起動要求を追加。
- 汎用 `runtime/mt00_trigger.py` 追加。KC内の原本から派生したMT00の構造/Manifest/SHAを検証し、Nodeで実際のinvocationガードを動かす。
- ユーザー明示は0〜49で従来通り。自動は50ラリーの既知根拠・限定権限・対象スレッドにだけ許す。
- 既存v014原本を保全。KCローカル派生ZIP以外にはこの例外を適用しない。
- これはホストの自動呼出しやマウント移管E2Eの実証ではない。ChatGPTが応答処理中にこのRuntime契約を実行する必要がある。
