#!/bin/sh
# Build script for 'Cuma Numpang Ngecas 5 Menit' (1080x1920, 24fps, Blocky Toon 3D Shorts)
# Usage:
#   sh build.sh stills   # Stage 1 visual QA: 20 key stills + contact_sheet.jpg + readcheck + mix.wav
#   sh build.sh full     # Stage 2 full render: video.mp4 + mix.wav + mux (-14 LUFS) + poster.jpg + self-checks
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/data/user/0/ai.antialp/files/home/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the lemo-opuscar library folder"; exit 1; }

MODE="${1:-full}"
SIZE="1080x1920"
FPS="24"
WORKERS="${WORKERS:-4}"
mkdir -p "$HERE/out" "$HERE/stills"

cd "$LIB"

# Export events & verify on-screen text contract
node core/render/events.mjs "$HERE" --size "$SIZE"
node core/render/readcheck.mjs "$HERE" --size "$SIZE" --q "fast=1"

# Build mixed audio (user's real voice + accelerating pizzicato/marimba score + foley) & subtitles_id.srt
"$LIB/.venv/bin/python" "$HERE/mix.py"

if [ "$MODE" = "stills" ]; then
  node core/render/still.mjs "$HERE" \
    01.4 05.5 10.3 13.4 17.2 21.2 23.2 24.8 28.0 32.1 35.3 38.0 40.8 41.9 42.7 44.0 46.5 49.4 51.4 52.2 \
    --size "$SIZE" --out "$HERE/stills"
  "$LIB/.venv/bin/python" core/render/sheet.py "$HERE/out/contact_sheet.jpg" \
    "$HERE"/stills/t_*.jpg --cols 4 --w 340
  echo "stills + contact_sheet.jpg ready in $HERE/out/"
  exit 0
fi

# Full 24fps render
node core/render/video.mjs "$HERE" --size "$SIZE" --fps "$FPS" --workers "$WORKERS" --out "$HERE/out/video.mp4"

# Master to -14 LUFS with subtle film grain (1)
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/numpang-ngecas.mp4" "$FPS" 1

# Render QA stills, poster.jpg & contact_sheet.jpg
node core/render/still.mjs "$HERE" \
  01.4 05.5 10.3 13.4 17.2 21.2 23.2 24.8 28.0 32.1 35.3 38.0 40.8 41.9 42.7 44.0 46.5 49.4 51.4 52.2 \
  --size "$SIZE" --out "$HERE/stills"
cp "$HERE/stills/t_35.3.jpg" "$HERE/poster.jpg"
"$LIB/.venv/bin/python" core/render/sheet.py "$HERE/out/contact_sheet.jpg" \
  "$HERE"/stills/t_*.jpg --cols 4 --w 340

# Final technical self-checks (loudness + blackdetect)
echo "=== Loudness (ebur128) ==="
ffmpeg -hide_banner -nostats -i "$HERE/numpang-ngecas.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):" | head -3
echo "=== Black frame check ==="
ffmpeg -hide_banner -nostats -i "$HERE/numpang-ngecas.mp4" -vf blackdetect=d=0.1:pix_th=0.1 -an -f null - 2>&1 | grep blackdetect || echo "No black frames detected."
echo "DONE: $HERE/numpang-ngecas.mp4"
