# 公開サイトの編集正本

5サイトのソース。共通7ファイルは ai-agent-operations の app/ にだけ置き、他4サイトへビルド・反映時にコピーする。公開先の設定、GitHub Pagesの製造、GPT Sitesの反映手順は [TOOLS/SITE_MIRROR](../TOOLS/SITE_MIRROR/README.md)。

## Git記事発信元

[article-library](article-library/README.md) はGitHub Pages専用の記事正本。記事・検索・RSS・索引は自動生成する。既存5サイトのネイティブソースやNOTE原掲載は変更しない。

公開用Runtime・検証・配布の実体は別 [Runtime公開資材倉庫](https://github.com/nlcws/runtime-public-archive) を固定参照し、ビルド・ネイティブ反映時のみ合成する。公開索引と表示コードはこのディレクトリが正本。

公開はGitHub Pages一本。旧GPT Sites向けのソース構成は移管時の来歴・ビルドの互換性保持用で、通常運用では同期・再公開しない。
