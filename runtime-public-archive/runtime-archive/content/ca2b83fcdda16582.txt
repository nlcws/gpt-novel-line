# ROBUSTNESS AUDIT integration

- `ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip` はユーザー提供の元Runtime ZIPを**内部バイト改変なしで**候補内へ保管したもの。
- `runtime/robustness.py` は別実装の構造監査アダプタ。添付元の自然言語Runtime全体をソフトウェアに翻訳・代替したものではない。
- 入力監査元の `manifest.json` と内容のSHAを検査してから、その規約の下で読取専用のパッケージ検証を行う。
- 自己検証者の自己申告だけでは全体PASSを出さない。構造PASSでも総合UNVERIFIEDを返す。
- 監査原文は別所有。配布ファイルに含まれることは正本採用・権限取得を意味しない。

## βv008 監査ゲート
- `runtime/audit_gate.py` は`manufacture`/`audit-candidate`からBeanの読取専用監査を呼び出す。
- `MANIFEST.json`がZIP直下にあるRuntimeもSHA検証対象へ修正した。
- 実際の候補に対し意図的に改変したコピーを作り、監査器が拒否することを検証する。
- 同一Hostの別Python処理であり、Modelの意味監査・外部監査の独立性を詐称しない。
- 候補の製造と監査結果は別記録。`INDEPENDENT_AUDIT_REPORT.json`は配布・正式採用のPASSではない。
