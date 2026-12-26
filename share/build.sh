#!/bin/sh
# Renders the link preview images in public/share from share/cards.html with headless Chrome.
# Override the browser with CHROME=/path/to/chrome if it isn't in the default macOS location.
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p public/share

render() {
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --user-data-dir="$TMP/$1" --window-size=1200,630 --virtual-time-budget=5000 \
    --screenshot="$TMP/$1.png" "file://$PWD/share/cards.html?card=$1" 2>/dev/null
  sips -s format jpeg -s formatOptions 88 "$TMP/$1.png" --out "public/share/$1.jpg" >/dev/null
  echo "Wrote public/share/$1.jpg"
}

for card in home konsultech b1t1-shawarma t-tracker; do render "$card" & done
wait
