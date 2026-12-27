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
  name=$(echo "$weight" | tr '[:upper:]' '[:lower:]')
  curl -fsSL -o "$FONTS/$weight.ttf" "$SOURCE/BIZUDPGothic-$weight.ttf"
  uvx --from 'fonttools[woff]==4.60.1' pyftsubset "$FONTS/$weight.ttf" --text-file=site/chars.txt --flavor=woff2 --no-hinting \
    --output-file="site/public/fonts/$name.woff2"
  # Latin letters come from Noto Sans, because those of BIZ UDPGothic have very short descenders.
  uvx --from 'fonttools[woff]==4.60.1' pyftsubset "assets/fonts/NotoSansJP-$weight.otf" --unicodes=U+20-7E,U+A9,U+2013,U+2018-201D --flavor=woff2 --no-hinting \
    --output-file="site/public/fonts/latin-$name.woff2"
done
node site/build.ts
