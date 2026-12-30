# Lesson 10｜Runtime Overlayとしてまとめる

ここまでの要素を重ねると、
チャット型AIを用途固有の運用環境として扱えるようになります。

---

## 最小構成

- Role：何の担当か
- Source of Truth：何を正本にするか
- Authority：何をしてよいか
- State：今どこまで進んでいるか
- STOP / ASK：いつ止まるか
- Validation：何を確認するか
- Handoff：どう引き継ぐか
- Lifecycle：開始・更新・終了をどう扱うか

これを
**Chat AI Runtime Overlay**
と呼びます。

---

## Runtimeの考え方

Overlay単体がRuntimeなのではありません。

**Chat AI + Overlay + Project State**

の組み合わせで、実際の運用環境になります。

---

## 最小テンプレート

> Role：あなたは○○担当です。  
> SoT：添付の○○を正本とします。  
> Authority：下書きと整理のみ許可。外部送信は禁止。  
> STOP：矛盾・不足・削除が必要な場合は停止。  
> Validation：出力前に条件違反を確認。  
> State：作業終了時に進捗を要約。  
> Handoff：次回再開用に、確定・未確定・次工程を残す。  
> Lifecycle：開始時に正本確認、終了時にState保存。

---

## 練習

自分の仕事1つを、
この8項目でRuntime Overlay化してください。
