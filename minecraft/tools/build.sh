#!/usr/bin/env bash
# Bundle the scripts and package both packs as one importable .mcaddon file.
set -euo pipefail
cd "$(dirname "$0")/.."
npx esbuild src/main.ts --bundle --format=esm --platform=neutral --target=es2020 \
  --external:@minecraft/server --external:@minecraft/server-ui \
  --outfile=packs/WordCraft_BP/scripts/main.js --log-level=warning
mkdir -p dist
rm -f dist/*.mcpack dist/WordCraft-English.mcaddon
(cd packs/WordCraft_BP && zip -qr ../../dist/WordCraft_BP.mcpack .)
(cd packs/WordCraft_RP && zip -qr ../../dist/WordCraft_RP.mcpack .)
(cd dist && zip -q WordCraft-English.mcaddon WordCraft_BP.mcpack WordCraft_RP.mcpack && rm WordCraft_BP.mcpack WordCraft_RP.mcpack)
ls -la dist/WordCraft-English.mcaddon
