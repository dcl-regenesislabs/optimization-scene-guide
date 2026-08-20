#!/bin/bash
# shared helpers for the recording scripts — sourced, not run directly

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

IOS_UDID="${IOS_UDID:-1DD7B8A8-BECD-512A-93F5-11A7ABBD2CBC}"
PREVIEW_HOST="${PREVIEW_HOST:-http://$(ipconfig getifaddr en0):8001}"

checkout_and_build() {
  local branch="$1"
  if [[ -n "$(git status --short)" ]]; then
    echo "!! working tree dirty — commit/stash first" >&2
    exit 1
  fi
  echo ">> checkout $branch"
  git checkout -q "$branch"
  echo ">> build"
  npm run build 2>&1 | grep -E 'error|completed without' || true
}

launch_phone() {
  local url="decentraland://open?preview=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1],safe=''))" "$PREVIEW_HOST")&position=0%2C0"
  echo ">> launching phone at $PREVIEW_HOST"
  xcrun devicectl device process launch --device "$IOS_UDID" \
    --terminate-existing --payload-url "$url" org.decentraland.godotexplorer | tail -1
}

shots() {
  cat <<EOF

════════════════════════════════════════════════════════════════
  $1
════════════════════════════════════════════════════════════════
$2

  Remember: stats panel open, QuickTime recording the phone.
  Save the .mov into THIS directory when done.
════════════════════════════════════════════════════════════════
EOF
}
