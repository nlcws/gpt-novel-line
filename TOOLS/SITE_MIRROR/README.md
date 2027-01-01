# Public-site standby mirror

The five current owner-public ChatGPT Sites are the source for page text and
site-only public files. The existing GitHub main repository is the source for
already published exact-byte Runtime files: the script copies by SHA-256
against the public archive index, rather than regenerating an archive.

The output is a static-hosted, read-only standby copy. HTML and CSS are copied from the primary Sites with route substitutions; the two portable UI bundles are built from the **same original Site component sources** as the primary, verified by SHA-256, and copied unchanged. The mirror does not own a second implementation. The deployment addresses are defined once in portable-hosts.json; a per-page JSON configuration selects the hosting origins and base paths. Archive filters, reader, education search and clipboard/share functions use the portable components. Native browser/clipboard capabilities can still depend on the device. Server-side actions do not transfer.
All original public TXT, JSON, ZIP and other data are copied unchanged. The
separate mirror manifest maps source URLs to local paths; the HTML preserves
canonical origins and sets noindex. The separate mirror index is a simple local file search, not an AI service. It does not collect visitor data.

The workflow runs on relevant main changes, weekly, and manually. It builds and
validates in a fresh directory, publishes only after required source URL and
archive SHA checks succeed, and retains the last good snapshot in the
pages-standby branch if the origins are unavailable or the build fails.
The workflow must use GitHub Pages **GitHub Actions** publishing source
once the first snapshot has passed. Branch publishing only is insufficient
for commits made with the GitHub Actions token.

Any optional linked external website is outside the mirror. Raw machine
readable sources can retain their original (canonical) URLs, use
mirror-manifest.json to find the equivalent local file. No primary site is modified.

Manual build (from repository root):
```sh
python -m pip install lxml==6.1.1
python TOOLS/SITE_MIRROR/sync.py --repo . --out /tmp/gpt-novel-line-mirror
```

Static navigation is rewritten once during export. Portable React islands only
resolve paths within their own mounted roots; the explicitly labeled original
site link remains an external canonical destination.

Portable asset references include the verified source SHA-256 as a version query,
so a browser cache cannot mix a new mirror page with an earlier UI bundle.
