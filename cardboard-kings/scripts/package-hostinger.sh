#!/usr/bin/env bash
# Builds the site and packages dist/ into an archive ready to upload to
# Hostinger's public_html via hPanel -> File Manager -> Upload -> Extract.
#
# Usage: npm run package:hostinger
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

OUT="cardboard-kings-hostinger.zip"

echo "==> Building production bundle"
npm run build

echo "==> Stripping source maps from the upload"
# Source maps are ~1.8 MB and expose the unminified source. They are useful
# locally but should not sit in public_html.
find dist -name '*.map' -delete

echo "==> Verifying deploy contents"
test -f dist/index.html   || { echo "ERROR: dist/index.html missing"; exit 1; }
test -f dist/.htaccess    || { echo "ERROR: dist/.htaccess missing — check public/.htaccess"; exit 1; }

echo "==> Creating $OUT"
rm -f "$OUT"
# -r recurses; the trailing '.' includes dotfiles such as .htaccess.
( cd dist && zip -qr "../$OUT" . )

echo
echo "Done: $ROOT/$OUT"
echo "Upload it to public_html in hPanel -> File Manager, then Extract."
unzip -l "$OUT"
