#!/usr/bin/env bash
# Sets up a machine for inspecting or checking the source PDF scans. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."
if ! command -v pdftoppm >/dev/null; then
  if command -v apt-get >/dev/null; then
    sudo=$(command -v sudo || true)
    $sudo apt-get update -qq && $sudo apt-get install -y -qq poppler-utils
  else
    echo "Install poppler, which provides pdftoppm, then run this again." >&2; exit 1
  fi
fi
node -e 'const [a, b] = process.versions.node.split(".").map(Number); if (a < 22 || (a === 22 && b < 23)) { console.error(`Node ${process.versions.node} is too old: 22.23.4 or newer is needed.`); process.exit(1); }'
[ -d node_modules ] || npm ci
missing=0
for pdf in tmp_files/sources/colebrooke1817.pdf tmp_files/sources/banerji1893.pdf; do
  if [ ! -f "$pdf" ]; then
    missing=1
  fi
done
if [ "$missing" -ne 0 ]; then
  cat >&2 <<'EOF'
Reference PDF scans are not tracked in git. Place them in tmp_files/sources/:
  - tmp_files/sources/colebrooke1817.pdf
    https://archive.org/details/algebrawitharith00brahuoft
  - tmp_files/sources/banerji1893.pdf
    https://archive.org/details/in.ernet.dli.2015.91778
Then re-run scripts/setup.sh to verify against scripts/SHA256SUMS.
(The PDFs are only needed for scan inspection; npm run dev/check/build work without them.)
EOF
  exit 1
fi
if command -v sha256sum >/dev/null; then sum="sha256sum"; else sum="shasum -a 256"; fi
$sum -c scripts/SHA256SUMS
echo "Ready."
