# GPT Novel Line 記事・資料庫
Git main が記事発信元。note は旧記事の公開日時と来歴を残す原掲載先。既存note記事は削除・変更しない。

- `entries/<id>.json`: 1記事1正本。元noteの本文HTML・公開日・原掲載URLを保持し、本文SHAを固定。新規記事は `aYYYYMMDD-NNN`、status=publish、published_at はタイムゾーン付き、origin_url は null。既存の構造を使い、本文HTMLを編集する。下書きは公開リポジトリに置かない。
- `assets.json` と `images/`: 公開本文に参照された画像のみ。表示用WebPを生成し、元画像ハッシュと表示画像ハッシュを記録。元画像はNOTEに残る。
- 旧公開添付は元NOTE／公開棚の同一SHAの実体へのリンク。旧版を現行版とみなさない。
- 変更時は `python TOOLS/SITE_MIRROR/index_gate.py --repo .`。Pagesビルドが記事一覧、個別ページ、本文TXT、全文検索、RSS、AI索引、sitemapを同じ正本から生成する。生成物を個別編集しない。
- RSSの新着順は公開日時。新規記事の紹介・リンクは個別の共有ボタンから持ち出す。NOTEやSNSへの投稿は自動では行わない。
