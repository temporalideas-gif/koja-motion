#!/usr/bin/env bash
# Renders stills of a composition with the platform safe-zone overlay and tiles them into one sheet.
#   scripts/safe-zone-sheet.sh OmbakAtauIkan 0 300 560 1300 1900   → out/qa/safezones_OmbakAtauIkan.jpg
# Red = Reels UI (top bar, username/caption/audio, like/comment/share/save column);
# yellow = profile grid 3:4 crop; blue dashed = feed 4:5 crop; lime dashed = title / caption safe boxes.
set -euo pipefail
COMP="$1"; shift
FRAMES=("${@:-0}")
OUT=out/qa/safezones; mkdir -p "$OUT"
inputs=()
for f in "${FRAMES[@]}"; do
  npx remotion still src/index.ts "SafeZone-$COMP" "$OUT/${COMP}_$f.png" --frame="$f" --scale=0.4 --log=error ${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER}
  inputs+=(-i "$OUT/${COMP}_$f.png")
done
ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "hstack=inputs=${#FRAMES[@]}" -frames:v 1 "out/qa/safezones_$COMP.jpg" 2>/dev/null \
  || cp "$OUT/${COMP}_${FRAMES[0]}.png" "out/qa/safezones_$COMP.jpg"
echo "out/qa/safezones_$COMP.jpg"
