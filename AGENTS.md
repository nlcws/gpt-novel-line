# GPT Novel Line — Gitサイト更新規約

## 正本と変更範囲
- Git main の `SITE_SOURCE/<site-slug>/` がサイト編集正本。Pages生成物は編集しない。GPT Sitesは同期表示先。既存の公開方針・採用版・正本を勝手に変更しない。
- 変更前に最新mainと対象ソース・現行索引・配布原本を実読する。5サイト＋教育入口を横断し、共通ヘッダー/フッター/索引は共通定義から維持する。
- 新規・移転・版更新・公開停止に伴う変更は、本文やリンク先だけで完了にしない。

## 変更＝索引確認（必須）
1. 変更/追加/廃止したページ・資料・ZIP・版・ルートを特定。実体、公開対象、現行/履歴、SHA-256と採用状態を確認する。
2. 影響する人間向け目次・公開資料棚、AI向けTXT/JSON索引、作品/検証/教育索引、配布台帳、sitemap/canonicalを確認・更新する。索引に正本がない資料を追加しない。旧ルートは案内/転送・履歴を適切に残す。
3. `python -B TOOLS/SITE_MIRROR/index_gate.py --repo .` を実行し、現行配布台帳・実ZIP・Runtime索引とchecksum、作品索引を突き合わせる。影響するサイトのテストも通す。
4. Gitで同一変更へ索引修正を含める。GitHub Pagesのビルドが同じ確定コミットから公開物を生成し、AI索引参照の到達、全体/サイト別sitemap、canonical/noindex、既存リンク/配布バイトの検査を通す。未確認・STOPなら新しい公開物へ進まない。
5. 実際のPages公開成功とmirror-manifestのGitコミットを確認してから「公開反映済み」と報告。GPT Sitesへ移植する場合は同じ確定Gitソースをステージし、各サイトのテスト・公開後の実リンクと索引、版を確認してpublished-state更新。Git pushだけでGPT公開済みとはしない。

新しいAI向け公開索引を作る場合は `TOOLS/SITE_MIRROR/index_gate.py` の対象に登録し、必要な参照形式と異常系を追加する。未公開・PENDING・履歴を現行として扱わない。外部サイトや原文の本文を勝手に取得・更新しない。定期のGPT Sites同期処理を追加しない。

## 記事発信元
- `SITE_SOURCE/article-library/entries/` は公開記事の正本。原掲載ID・日時・本文SHA・出典を保持する。新規記事は一記事一JSON、非公開・下書きは公開Gitに入れない。
- 記事・画像・索引・RSS・サイトマップを同じ正本から生成して検査。NOTEの旧掲載や他サイトの既存配布履歴は保持する。

## 倉庫分離後の正本
- Runtime実体・ZIP・公開用検証資料は https://github.com/nlcws/runtime-public-archive の正本。サイトは warehouse-lock.json のコミット・ツリーSHA・件数・サイズを固定し、ビルド時だけ一時的に配置する。倉庫への変更時はサイト側の固定参照、公開索引、配布チェックサムを同一公開契約として照合する。
- 旧Runtime実体をSITE_SOURCEやRUNTIME_ZIPに再コピーしてコミットしない。合成した一時コミットは絶対にpushしない。
