#!/usr/bin/env bash
# Builds release/: the pitch page, its screenshots and the playable demo, ready to publish.
# Run from anywhere: ./build-release.sh   It deletes and recreates release/ each time.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PITCH="$ROOT/pitch"
DEMO="$ROOT/demo"
OUT="$ROOT/release"

rm -rf "$OUT"
mkdir -p "$OUT/play"

# The demo: only what the game needs to run (no tests, notes or screenshots).
cp "$DEMO/index.html" "$OUT/play/index.html"
cp -R "$DEMO/css" "$DEMO/js" "$DEMO/art" "$DEMO/audio" "$OUT/play/"
cp "$DEMO"/*.svg "$OUT/play/"

# The pitch page with its own art, media and game screenshots.
cp "$PITCH/index.html" "$OUT/index.html"
for d in css js art media shots; do
  if [ -d "$PITCH/$d" ]; then cp -R "$PITCH/$d" "$OUT/"; fi
done
rm -f "$OUT/art/manifest.json"

# No stray system files.
find "$OUT" -name '.DS_Store' -delete

# Every local file the page and the game point to must exist.
missing=0
check_refs() { # $1 = html file, $2 = folder its paths are relative to
  while IFS= read -r ref; do
    [ -z "$ref" ] && continue
    if [ ! -f "$2/$ref" ]; then echo "Missing: $ref (from ${1#$OUT/})"; missing=1; fi
  done < <(grep -oE '(src|href)="[^"#:]+"' "$1" | sed -E 's/^(src|href)="//; s/"$//' | grep -v '\${' | sort -u)
}
check_refs "$OUT/index.html" "$OUT"
check_refs "$OUT/play/index.html" "$OUT/play"
[ "$missing" -eq 0 ] || { echo "Build finished with missing files."; exit 1; }

echo "Built $OUT: $(find "$OUT" -type f | wc -l | tr -d ' ') files."
