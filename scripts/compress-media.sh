#!/usr/bin/env bash
# Writes compressed copies of public/ media into public/media/.
# Originals are only read, never modified or deleted. Re-runnable: outputs are overwritten.
# Exits 1 if any output misses its size cap (or a source is missing / encode cannot fit).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC_DIR="$ROOT/public"
OUT_DIR="$SRC_DIR/media"

# Caps use decimal units: 1 MB = 1000000 bytes, 1 KB = 1000 bytes.
KB=1000

command -v ffmpeg >/dev/null 2>&1 || { echo "ffmpeg is required" >&2; exit 2; }
[ -d "$SRC_DIR" ] || { echo "missing $SRC_DIR" >&2; exit 2; }

mkdir -p "$OUT_DIR"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/compress-media.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT

FAILED=()

ffm() { ffmpeg -nostdin -y -loglevel error "$@"; }
file_size() { stat -c %s "$1"; }

# record NAME SRC OUT SETTINGS CAP STATUS  (SRC/OUT may be "" when absent)
record() {
  local name=$1 src=$2 out=$3 settings=$4 cap=$5 status=$6 ss="-" os="-"
  if [ -n "$src" ] && [ -f "$src" ]; then ss=$(file_size "$src"); fi
  if [ -n "$out" ] && [ -f "$out" ]; then os=$(file_size "$out"); fi
  printf '%-10s %12s %12s  %-22s %10s  %s\n' "$name" "$ss" "$os" "$settings" "$cap" "$status"
}

# encode_video SRC FPS CRF OUT
encode_video() {
  ffm -i "$1" -an -vf "scale=960:-2,fps=$2" \
    -c:v libx264 -preset slow -crf "$3" -pix_fmt yuv420p -movflags +faststart "$4"
}

# compress_video NAME CAP_BYTES
# Tries CRF 30..40 at 24 fps (binary search for the smallest CRF that fits),
# then the same at 15 fps if CRF 40 still misses the cap.
compress_video() {
  local name=$1 cap=$2 src="$SRC_DIR/$1.mp4" out="$OUT_DIR/$1.mp4"
  local fps lo hi mid f best="" best_fps="" best_crf=""
  if [ ! -f "$src" ]; then
    FAILED+=("$name: missing source")
    record "$name" "" "" "missing source" "$cap" MISSING
    return 0
  fi
  for fps in 24 15; do
    lo=30; hi=40
    f="$TMP/$name-$fps-$hi.mp4"
    encode_video "$src" "$fps" "$hi" "$f"
    [ "$(file_size "$f")" -le "$cap" ] || continue   # CRF 40 too big: try next fps
    while [ "$lo" -lt "$hi" ]; do
      mid=$(( (lo + hi) / 2 ))
      f="$TMP/$name-$fps-$mid.mp4"
      encode_video "$src" "$fps" "$mid" "$f"
      if [ "$(file_size "$f")" -le "$cap" ]; then hi=$mid; else lo=$(( mid + 1 )); fi
    done
    best="$TMP/$name-$fps-$hi.mp4"; best_fps=$fps; best_crf=$hi
    break
  done
  if [ -z "$best" ]; then
    FAILED+=("$name: no CRF 30-40 at 24/15 fps fits cap")
    record "$name" "$src" "" "CRF40 fps15 still over" "$cap" "OVER CAP"
    return 0
  fi
  mv -f "$best" "$out"
  record "$name" "$src" "$out" "crf=$best_crf fps=$best_fps" "$cap" OK
}

# make_poster NAME  (frame at ~1s of the compressed OUT_DIR/NAME.mp4 -> OUT_DIR/NAME.webp)
make_poster() {
  local name=$1 src="$OUT_DIR/$1.mp4" out="$OUT_DIR/$1.webp" cap=$(( 40 * KB )) q f
  for q in 80 70 60 50 40 30; do
    f="$TMP/$name-poster-q$q.webp"
    ffm -ss 1 -i "$src" -frames:v 1 -vf "scale=960:-2" \
      -c:v libwebp -quality "$q" -compression_level 6 "$f"
    if [ "$(file_size "$f")" -le "$cap" ]; then
      mv -f "$f" "$out"
      record "$name poster" "" "$out" "q=$q @1s" "$cap" OK
      return 0
    fi
  done
  FAILED+=("$name poster: over cap at q30")
  record "$name poster" "" "" "q30 still over" "$cap" "OVER CAP"
}

# compress_image SRC_FILE NAME WIDTH CAP_BYTES  (SRC_FILE relative to public/, output NAME.webp)
compress_image() {
  local srcfile=$1 name=$2 width=$3 cap=$4 src="$SRC_DIR/$1" out="$OUT_DIR/$2.webp" q f
  if [ ! -f "$src" ]; then
    FAILED+=("$name: missing source")
    record "$name" "" "" "missing source" "$cap" MISSING
    return 0
  fi
  for q in 85 75 65 55 45 35 25; do
    f="$TMP/$name-q$q.webp"
    ffm -i "$src" -frames:v 1 -vf "scale='min($width,iw)':-2" \
      -c:v libwebp -quality "$q" -compression_level 6 "$f"
    if [ "$(file_size "$f")" -le "$cap" ]; then
      mv -f "$f" "$out"
      record "$name" "$src" "$out" "q=$q w<=$width" "$cap" OK
      return 0
    fi
  done
  FAILED+=("$name: over cap at q25")
  record "$name" "$src" "" "q25 still over" "$cap" "OVER CAP"
}

printf '%-10s %12s %12s  %-22s %10s  %s\n' NAME "SRC_BYTES" "OUT_BYTES" SETTINGS CAP_BYTES STATUS

compress_video P1 $(( 800 * KB ))
compress_video P2 $(( 1800 * KB ))
compress_video P3 $(( 1800 * KB ))
compress_video P4 $(( 1300 * KB ))
compress_video P5 $(( 3000 * KB ))

for n in P1 P2 P3 P4 P5; do
  [ -f "$OUT_DIR/$n.mp4" ] && make_poster "$n"
done

for n in goku bartozai genkart jobify obito beerus infragen; do
  compress_image "$n.png" "$n" 1200 $(( 120 * KB ))
done

for n in 1 2 3 4; do
  compress_image "clg$n.jpeg" "clg$n" 256 $(( 30 * KB ))
done

compress_image me1.jpeg me1 512 $(( 60 * KB ))

if [ "${#FAILED[@]}" -gt 0 ]; then
  echo "" >&2
  echo "CAP CHECK FAILED:" >&2
  printf '  - %s\n' "${FAILED[@]}" >&2
  exit 1
fi
echo ""
echo "All outputs within caps."
