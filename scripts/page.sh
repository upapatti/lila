#!/usr/bin/env bash
# Renders pages of a scan to look at. Prints the path of each picture.
#   scripts/page.sh colebrooke 215            one page
#   scripts/page.sh banerji 171 174           a range
#   scripts/page.sh colebrooke 218 300 x y w h   a 300 dpi crop, x y w h in pixels at 300 dpi
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in
  colebrooke) pdf=tmp_files/sources/colebrooke1817.pdf ;;
  banerji) pdf=tmp_files/sources/banerji1893.pdf ;;
  *) sed -n '2,5p' "$0"; exit 2 ;;
esac
[ -f "$pdf" ] || { echo "$pdf is missing: run scripts/setup.sh" >&2; exit 1; }
command -v pdftoppm >/dev/null || { echo "pdftoppm is missing: run scripts/setup.sh" >&2; exit 1; }
out=tmp_files/pages; mkdir -p "$out"
if [ $# -eq 7 ]; then
  name="$out/$1-$2-$4-$5-$6-$7"
  pdftoppm -r "$3" -f "$2" -l "$2" -x "$4" -y "$5" -W "$6" -H "$7" -png -singlefile "$pdf" "$name"
  echo "$name.png"
else
  for p in $(seq "$2" "${3:-$2}"); do
    pdftoppm -r 120 -f "$p" -l "$p" -png -singlefile "$pdf" "$out/$1-$p"
    echo "$out/$1-$p.png"
  done
fi
