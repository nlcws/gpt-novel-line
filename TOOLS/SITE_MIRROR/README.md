# Public-site standby mirror

The five current owner-public ChatGPT Sites are the source for page text and
site-only public files. The existing GitHub main repository is the source for
already published exact-byte Runtime files: the script copies by SHA-256
against the public archive index, rather than regenerating an archive.

The output is a **static, read-only** standby copy. HTML is adapted for GitHub
Pages; original dynamic application controls and server actions do not transfer.
All original public TXT, JSON, ZIP and other data are copied unchanged. The
separate mirror manifest maps source URLs to local paths; the HTML preserves
canonical origins and sets noindex. The mirror index is a simple local file
search, not an AI service. It does not collect visitor data.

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
