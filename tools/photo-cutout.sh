#!/bin/sh
# Regenerates the hero photo cut-out used by index.htm:
#   images/photo-cutout-300.webp, -480.webp and -720.webp
#
#   tools/photo-cutout.sh                      # from images/photo.jpg
#   tools/photo-cutout.sh path/to/new-photo.jpg
#
# The source photo is never modified. Best results: a head-and-shoulders portrait
# around 6:7 (e.g. 720x840) with the shoulders reaching the bottom edge, on a plain wall.
# It also updates the ?v= on the image links in index.htm, so the new photo is not
# served from an old cache. If the face lands differently in the small round phone avatar, adjust
# --avatar-zoom / --avatar-y on .photo-stage in style.css.
#
# Background removal (set ENGINE=vision or ENGINE=rembg to choose):
#   vision  macOS 14+ on-device subject lifting, tools/lift-subject.swift (default on a Mac)
#   rembg   pip install "rembg[cpu,cli]"  (any OS; downloads a ~170 MB model on first run)
# Also needs cwebp: brew install webp

set -eu
cd "$(dirname "$0")/.."

src="${1:-images/photo.jpg}"
[ -f "$src" ] || { echo "No such photo: $src" >&2; exit 1; }
command -v cwebp >/dev/null 2>&1 || { echo "cwebp not found: brew install webp" >&2; exit 1; }

engine="${ENGINE:-}"
if [ -z "$engine" ]; then
    if [ "$(uname)" = Darwin ] && command -v swift >/dev/null 2>&1; then engine=vision; else engine=rembg; fi
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT INT TERM

case "$engine" in
    vision)
        echo "Removing the background with macOS subject lifting..."
        swift tools/lift-subject.swift "$src" "$tmp/cutout.png"
        ;;
    rembg)
        command -v rembg >/dev/null 2>&1 || { echo "rembg not found: pip install \"rembg[cpu,cli]\"" >&2; exit 1; }
        echo "Removing the background with rembg..."
        rembg i -m u2net_human_seg -a "$src" "$tmp/cutout.png"
        ;;
    *)
        echo "Unknown ENGINE: $engine (use vision or rembg)" >&2; exit 1
        ;;
esac

for w in 300 480 720; do
    cwebp -quiet -q 82 -alpha_q 90 -m 6 -sharp_yuv -resize "$w" 0 "$tmp/cutout.png" -o "images/photo-cutout-$w.webp"
    echo "wrote images/photo-cutout-$w.webp"
done
# Cache-bust: point index.htm at the new files so browsers and Cloudflare fetch them.
stamp="$(date +%Y%m%d%H%M)"
perl -pi -e "s/(photo-cutout-\d+\.webp)(\?v=[\w-]*)?/\$1?v=$stamp/g" index.htm
echo "updated the image links in index.htm to ?v=$stamp"
