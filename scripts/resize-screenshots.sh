#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../public/img/screenshots"
for layout in desktop mobile; do
  if [[ $layout == desktop ]]; then
    widths=(640 960 1280)
    thumbnail=192
  else
    widths=(432 648)
    thumbnail=72
  fi
  mkdir -p "$layout/thumbs"
  for file in "$layout"/*-{light,dark}.webp; do
    for width in "${widths[@]}"; do
      cwebp -quiet -q 90 -m 5 -sharp_yuv -resize "$width" 0 "$file" -o "${file%.webp}-$width.webp"
    done
    cwebp -quiet -q 78 -resize "$thumbnail" 0 "$file" -o "$layout/thumbs/${file##*/}"
  done
done
