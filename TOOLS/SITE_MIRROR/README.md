# Git-first public Sites

**Editing source: SITE_SOURCE in main.** GitHub Pages is the sole public/search host. Legacy GPT Sites origins are build-local aliases and historical identities only. The retained React/TypeScript, page content, public files,
and UI components, with destination URLs in portable-hosts.json. Common shell and gateway probe files have a single canonical copy in SITE_SOURCE/ai-agent-operations; build and stage copy these into the other four projects.
Never import live GPT Sites back into Git as an automatic update.

- `SITE_SOURCE/<site-slug>/`: canonical editable source. Native provider project
  identity, private migration notes and credentials are excluded.
- `SITE_SOURCE/published-state.json`: last confirmed GPT Sites source version and
  matching Git tree per site plus shared-file digest. A changed source tree is pending until the native
  publish succeeds; do not label it live early.
- `build_from_git.py`: independently rebuilds all five native apps from the
  committed source with local Workers, then renders and verifies the Pages
  publication; no request to the GPT Sites production origins. The retained XML under discovery/ is a build-only inventory seed, not a second search sitemap; search sitemaps list only canonical indexable HTML. The Pages build publishes self-canonical indexable HTML and a root sitemap plus llms.txt. Reproduced articles whose canonical is the original note article retain that canonical and remain noindex on Pages. Only search metadata/sitemaps are transformed; distributable source files remain exact.
- `stage_site_source.py`: stages the exact Git tree into a separately opened
  native Sites checkout after checking its expected HEAD and clean status.
  The authorized Dot/native Sites workflow builds, packages, saves, deploys
  and verifies the resulting version. There is no persistent Sites credential
  in GitHub Actions; a Git push alone is not a native Sites deployment.
- `pages-standby`: last verified generated Pages release, not an editing source.
  Failed builds do not overwrite it. Runtime archive bytes are checked against
  the published SHA-256 list. No writes to visitor DBs or AI inference routes.

GitHub Actions runs after relevant main changes, weekly, and manually. The public root is a normal gateway: each navigation card links directly to the GitHub Pages destination. No probes, redirects to legacy hosting, or background polling. To
publish native GPT Sites, first ensure the current project/edition/audience
matches the last published state, stage changed site(s) from the same Git
commit, run the native tests/build, push through Sites' authorized source
workflow and deploy. Verify successful deployment and update published-state
with the Git tree and native live version. A change made directly on the native
site is drift: stop rather than silently importing or overwriting it.

If GPT Sites becomes unavailable, Git updates and Pages publishing continue;
only the native deployment gate remains pending. Do not unpublish, redirect,
or change the canonical primary host unless the owner authorizes withdrawal.
Do not copy private provider metadata into public Git.

## Mandatory index gate on change
See repository [AGENTS.md](../../AGENTS.md). A change is not complete until its indexes are checked. `python -B TOOLS/SITE_MIRROR/index_gate.py --repo .` checks current distribution count/absence, release copy and source ZIP SHA-256, archive/index checksums, content map and works-index files. `sync.py` treats declared discovery endpoints and the owned public links they advertise as required (without crawling historical/raw prose). `build_from_git.py` runs source and generated-index gates before publishing; the latter checks public index targets, root/specific sitemaps and canonical/noindex status. New index types must be registered in index_gate.py. Git-only verification does not claim native GPT Sites deployment.

## Runtime資材倉庫の参照
[Runtime公開資材倉庫](https://github.com/nlcws/runtime-public-archive) の固定コミットとツリーSHA・件数・サイズを `warehouse-lock.json` に記録。公開ビルド・索引検査・ネイティブ反映はいずれも `warehouse_mount.py` で一時的な合成ビューを作り、公開URL・配布ファイル・ネイティブ用ツリーを維持する。元リポジトリを変更せず、合成コミットはpushしない。倉庫の更新時は新コミット・各ツリーのSHA、安定版JSONの一致、サイト索引を確認してから固定参照を更新する。停止時は最後の正常公開が残る。

## Git-only publication (2027-01-02)
GPT Sites general public access is retired. All current public links and share URLs, active AI discovery indexes, and article HTML links are rendered to the GitHub Pages counterpart. Raw Runtime ZIPs/TXT and original note article source are unchanged. Legacy origin identifiers are retained only for source mapping and provenance; derived indexes record both source and public hashes. Native Sites staging remains a historical recovery path and is not part of the normal publishing workflow.
