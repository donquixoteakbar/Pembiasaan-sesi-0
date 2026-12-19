#!/usr/bin/env bash
# Probe: tes izin tulis file biasa via API (tanpa menyentuh .github/workflows).
set -euo pipefail
BAD="9f977617371dc6672a78c75008a1639e81bdfa70"
SAFE="2d893b41d613d9465c08798897c880083cfc02b1"
if [ -f index.html ] && [ -f lihat.html ] && [ -f wali.html ]; then
  echo "Web app sudah dipulihkan — skip."
  exit 0
fi
git config user.name  "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git revert --no-edit "$BAD"
test -f index.html && test -f lihat.html && test -f wali.html
test -f manifest.json && test -f sw.js && test -d assets/avatars
test ! -e app && test ! -e .gradle && test ! -e gradlew
git push origin HEAD:main
echo "PEMULIHAN_SELESAI commit=$(git rev-parse HEAD)"
