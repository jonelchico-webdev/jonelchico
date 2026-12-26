#!/bin/sh
# Renders resume/resume.html to PDF with headless Chrome.
#
#   yarn resume                                 the CV on the site, public/Jonel-Chico-Resume.pdf
#   yarn resume "<phone number>" <file.pdf>     a copy with your phone number, for job applications
#
# The repository is public, so the phone number isn't kept in it, and the second form refuses to write there.
# Override the browser with CHROME=/path/to/chrome if it isn't in the default macOS location.
set -e
root="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
phone="$1"
out="${2:-$root/public/Jonel-Chico-Resume.pdf}"

if [ -n "$phone" ]; then
  [ -n "$2" ] || { echo "Say where to save the copy with your phone number, for example ~/Documents/CV.pdf" >&2; exit 1; }
  folder="$(cd "$(dirname "$2")" && pwd)"
  case "$folder/" in "$root"/*) echo "That's inside the public repository. Save it somewhere else." >&2; exit 1 ;; esac
  out="$folder/$(basename "$2")"
fi

"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$out" \
  "file://$root/resume/resume.html#$phone" 2>/dev/null
echo "Wrote $out"
