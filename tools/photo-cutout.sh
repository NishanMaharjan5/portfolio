#!/bin/sh
# Makes a background-removed cut-out of a photo:
#   images/photo-cutout-300.webp, -480.webp and -720.webp
#
#   tools/photo-cutout.sh path/to/photo.jpg
#
# The hero figure (images/hero-figure-*.webp) is a tighter, edge-cleaned export made from
# this cut-out; see the hero__figure markup in index.htm. The source photo is never modified.
# Best results: a head-and-shoulders portrait with the shoulders reaching the bottom edge,
# on a plain wall. The output keeps the source's full frame, so crop the photo to the
# head and shoulders first. If index.htm already links the files, their ?v= stamp is
# updated so the new photo is not served from an old cache.
#
# Background removal (set ENGINE=vision or ENGINE=rembg to choose):
#   vision  macOS 14+ on-device subject lifting, tools/lift-subject.swift (default on a Mac)
#   rembg   pip install "rembg[cpu,cli]"  (any OS; downloads a ~170 MB model on first run)
# Also needs cwebp: brew install webp

set -eu
cd "$(dirname "$0")/.."

[ $# -ge 1 ] || { echo "Usage: tools/photo-cutout.sh path/to/photo.jpg" >&2; exit 1; }
src="$1"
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

mkdir -p images
for w in 300 480 720; do
    cwebp -quiet -q 82 -alpha_q 90 -m 6 -sharp_yuv -resize "$w" 0 "$tmp/cutout.png" -o "images/photo-cutout-$w.webp"
    echo "wrote images/photo-cutout-$w.webp"
done
# Cache-bust: point index.htm at the new files so browsers and Cloudflare fetch them.
stamp="$(date +%Y%m%d%H%M)"
perl -pi -e "s/(photo-cutout-\d+\.webp)(\?v=[\w-]*)?/\$1?v=$stamp/g" index.htm
echo "updated the image links in index.htm to ?v=$stamp"
