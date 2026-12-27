#!/bin/sh
# Rebuilds the website's fonts with only the characters that its pages use.
# Needs curl and uv (https://docs.astral.sh/uv/).
set -eu
cd "$(dirname "$0")/.."
SOURCE=https://raw.githubusercontent.com/google/fonts/6ce172f74aa355ea43eb964fa4a91570a4d3064d/ofl/bizudpgothic
FONTS=$(mktemp -d)
trap 'rm -r "$FONTS"' EXIT

node site/build.ts --chars
for weight in Regular Bold; do
  curl -fsSL -o "$FONTS/$weight.ttf" "$SOURCE/BIZUDPGothic-$weight.ttf"
  uvx --from 'fonttools[woff]==4.60.1' pyftsubset "$FONTS/$weight.ttf" --text-file=site/chars.txt --flavor=woff2 --no-hinting \
    --output-file="site/public/fonts/$(echo "$weight" | tr '[:upper:]' '[:lower:]').woff2"
done
node site/build.ts
