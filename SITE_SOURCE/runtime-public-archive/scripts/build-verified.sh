#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ "${SITES_ENV_READY:-}" != "1" ]]; then
  exec "${script_dir}/sites-env.sh" -- "$0" "$@"
fi

command -v timeout >/dev/null || {
  echo "build-verified.sh requires GNU timeout." >&2
  exit 69
}

vinext="${SITES_PROJECT_ROOT}/node_modules/.bin/vinext"
if [[ ! -x "${vinext}" ]]; then
  echo "vinext is unavailable. Run npm run install:ci and wait for it to finish before building." >&2
  exit 69
fi

echo "Generating online runtime assets..."
node "${script_dir}/generate-online-runtime-assets.mjs"

node "${script_dir}/build-portable-ui.mjs"

echo "Running bounded vinext build..."
timeout \
  --signal=TERM \
  --kill-after="${SITES_BUILD_KILL_AFTER:-10s}" \
  "${SITES_BUILD_TIMEOUT:-3m}" \
  "${vinext}" build

# Put text assets behind the Worker so the public URL always uses explicit
# UTF-8, even on hosts that bypass the Worker for static files or ignore _headers.
# Only move built output; the source files and every original byte stay intact.
mkdir -p "${SITES_PROJECT_ROOT}/dist/client/_raw-utf8/runtime-archive"
mv "${SITES_PROJECT_ROOT}/dist/client/runtime-archive/content" \
  "${SITES_PROJECT_ROOT}/dist/client/_raw-utf8/runtime-archive/content"

for name in llms.txt START_HERE_ONLINE_RUNTIME.txt online-runtime-manifest.txt read-policy.txt runtime-entrypoints.txt runtime-index.txt runtime-family-catalog.txt; do
  mv "${SITES_PROJECT_ROOT}/dist/client/$name" "${SITES_PROJECT_ROOT}/dist/client/_raw-utf8/$name"
done

"${script_dir}/validate-artifact.sh"
