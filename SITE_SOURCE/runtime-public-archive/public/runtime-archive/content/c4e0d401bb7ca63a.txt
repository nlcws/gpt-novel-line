# Failure Cases｜壊れ方を先に見る

## Failure 1｜正本なし
AIが古い一般知識を混ぜる。

原因：
Source of Truth未指定。

---

## Failure 2｜権限なし
AIが「便利だから」と勝手に次工程まで進む。

原因：
Authority境界なし。

---

## Failure 3｜STOPなし
矛盾を見つけても補完して続行。

原因：
STOP / ASKなし。

---

## Failure 4｜検証なし
文章は綺麗だが数字が違う。

原因：
Validationなし。

---

## Failure 5｜会話だけで状態管理
数日前の仮案が確定事項と混ざる。

原因：
Stateが外部化されていない。

---

## Failure 6｜Handoffなし
別チャットで同じ説明を最初からやり直す。

原因：
再開可能な状態が残っていない。
