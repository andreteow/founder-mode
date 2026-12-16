#!/bin/bash
# Founder Mode vertical trailer (1080x1920): the one command.
#   ./build.sh            recapture the game from demo/, then render, mix and encode everything
#   ./build.sh --no-capture   reuse trailer/captures/ (picture or sound changes only)
#   STILLS=1 ./build.sh   use the still paintings with a made camera move instead of the clips
# Needs: node, ffmpeg (with libx264, libwebp), Google Chrome, playwright-core (PW_DIR).
# Writes: trailer/trailer.mp4, trailer-poster.webp, trailer.vtt, contact-sheet.webp, captures/.
set -euo pipefail
cd "$(dirname "$0")"
T=..
export TRAILER_CACHE="${TRAILER_CACHE:-$PWD/.cache}"
W="$TRAILER_CACHE/work"; mkdir -p "$W"

if [ "${1:-}" != "--no-capture" ]; then
  echo "== capture the game (demo/) =="
  node capture.js
fi

echo "== picture =="
node render.js --out "$W/picture.mp4"

echo "== sound =="
node mix.js "$W/mix.wav"

echo "== captions =="
node make-vtt.js "$T/trailer.vtt"

echo "== encode =="
# H.264 High, yuv420p, 30 fps, AAC 192k, faststart. Two-pass at 2.6 Mbit/s keeps it near 12 MB.
ffmpeg -v error -y -i "$W/picture.mp4" -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -b:v 2500k -maxrate 4500k -bufsize 9000k -pass 1 -passlogfile "$W/x264" -an -f mp4 /dev/null
ffmpeg -v error -y -i "$W/picture.mp4" -i "$W/mix.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -b:v 2500k -maxrate 4500k -bufsize 9000k -pass 2 -passlogfile "$W/x264" -r 30 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$T/trailer.mp4"

echo "== poster and contact sheet =="
# Poster: a hook frame at 1.6 s (Ingrid, the folder sliding at us, "She wants to buy your company."
# at 104 px). Contact sheet: two frames a second, 216x384 tiles.
ffmpeg -v error -y -ss 1.6 -i "$W/picture.mp4" -frames:v 1 -c:v libwebp -quality 88 "$T/trailer-poster.webp"
ffmpeg -v error -y -i "$T/trailer.mp4" -vf "fps=2,scale=216:-1,tile=12x7" -frames:v 1 -c:v libwebp -quality 80 "$T/contact-sheet.webp"

echo "== checks =="
ffprobe -v error -show_entries stream=codec_name,profile,pix_fmt,width,height,r_frame_rate -show_entries format=duration,size -of compact "$T/trailer.mp4"
ffmpeg -hide_banner -nostats -i "$T/trailer.mp4" -map 0:a -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p' | grep -E "I:|Peak:"
ls -l "$T/trailer.mp4" "$T/trailer-poster.webp" "$T/contact-sheet.webp" "$T/trailer.vtt"
