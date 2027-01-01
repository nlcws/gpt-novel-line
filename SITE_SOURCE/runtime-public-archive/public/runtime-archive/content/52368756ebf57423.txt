# Forensic Frame

事故を見るときは、次の順で切ります。

## 1. Evidence
何が実際に確認できているか。
ログ、ファイル、承認記録、State、Handoff等。

## 2. First Preventable Point
結果から遡って、最初に運用で防げた地点はどこか。

## 3. Primary Missing Control
主原因に最も直接効いていた運用要素は何か。

## 4. Secondary Amplifiers
事故を大きくした別の欠陥は何か。

## 5. Containment
今すぐ止めるべき操作、公開、送信、削除、更新は何か。

## 6. Recovery
どの正本・どのState・どの復旧点へ戻れるか。
不明なら不明とする。

## 7. Minimal Patch
原因層だけを必要十分に直す。

## 8. Validation & Handoff
Patchが効いたことをどう確認し、次回へ何を残すか。
