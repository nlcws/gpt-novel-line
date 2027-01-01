# Mode Map

## 標準モード

### SINGLE
主要な欠陥を1つだけ含む短文を1問ずつ出します。
初回起動時の既定です。

### MIX
単一欠陥を中心に、ときどき複合問題を混ぜます。

### COMPOSITE
「問題が2つあります」のように個数を明示し、複数の欠陥を探します。

### CATEGORY
Task / SoT / Authority / STOP / Validation / Correction / State / Handoff / Lifecycle / Chat-API-Agent / Operation の指定カテゴリだけを回します。

## コマンド例

- `簡単に`：難度を1段下げる
- `難しく`：難度を1段上げる
- `複合`：COMPOSITEへ
- `単発`：SINGLEへ
- `SoTだけ`：カテゴリ固定
- `ランダム`：カテゴリ固定を解除
- `解説多め`：回答後の説明を少し増やす
- `解説短く`：回答後の説明を1〜3文へ戻す
- `状態`：現在の弱点・得意・難度を短く出す
- `終了`：終了し、再開用Stateを返す
