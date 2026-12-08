#!/usr/bin/env bash
set -euo pipefail
rm -rf dist
mkdir -p dist/engine
cp sw.js pwa.js accessibility.js manifest.webmanifest theme.css logo.svg icon.svg appearance.js i18n-en.js i18n-lessons.js progress.html progress.js progress-store.js puzzles.html puzzle-core.js puzzles-data.js puzzles.js index.html academy.html academy.js lessons.js chess-rules.js stockfish-client.js THIRD_PARTY.md README.md CHANGELOG.md CITATION.cff QUALITY_ASSURANCE.md VERSION .nojekyll dist/
cp -r docs dist/docs
base=https://github.com/nmrugg/stockfish.js/releases/download/v19.0.1
for asset in stockfish-19-lite-single.js stockfish-19-lite-single.wasm; do
  curl --fail --location --retry 3 "$base/$asset" -o "dist/engine/$asset"
done
test "$(wc -c < dist/engine/stockfish-19-lite-single.js)" -eq 28230
test "$(wc -c < dist/engine/stockfish-19-lite-single.wasm)" -eq 1845971
curl --fail --location --retry 3 https://raw.githubusercontent.com/nmrugg/stockfish.js/v19.0.1/Copying.txt -o dist/engine/Copying.txt
curl --fail --location --retry 3 https://github.com/nmrugg/stockfish.js/archive/refs/tags/v19.0.1.tar.gz -o dist/engine/stockfish.js-v19.0.1-source.tar.gz
grep -q 'GNU GENERAL PUBLIC LICENSE' dist/engine/Copying.txt
tar -tzf dist/engine/stockfish.js-v19.0.1-source.tar.gz >/dev/null
echo 'Prepared dist/ with Stockfish 19.0.1 and upstream source.'
python3 scripts/generate-icons.py
digest=$(find dist -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-16)
sed -i "s/__BUILD_HASH__/$digest/g" dist/sw.js
echo "PWA cache build: $digest"
