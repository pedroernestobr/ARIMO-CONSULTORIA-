#!/bin/bash
# Renderiza em blocos (com nova tentativa) e junta com o áudio
set -u
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
COMP=${1:-VSL}; OUT=${2:-out/arimo-vsl-4x5.mp4}; TOTAL=${3:-$(node -e "const t=require('./src/timings.json');const l=t[t.length-1];console.log(Math.ceil((l.s+l.d+3)*30))")}; STEP=300
mkdir -p out/seg-$COMP; : > out/seg-$COMP/list.txt
for ((a=0; a<TOTAL; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f=out/seg-$COMP/$(printf %05d $a).mp4
  for try in 1 2 3 4; do
    [ -s "$f" ] && break
    npx remotion render src/index.ts $COMP "$f" --frames=$a-$b --muted --browser-executable=$B --concurrency=3 --crf=19 --timeout=60000 --log=error >> out/seg-$COMP/log.txt 2>&1 || rm -f "$f"
  done
  [ -s "$f" ] || { echo "falhou bloco $a"; exit 1; }
  echo "file '$(basename $f)'" >> out/seg-$COMP/list.txt
  echo "ok $a-$b"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i out/seg-$COMP/list.txt -c copy out/seg-$COMP/video.mp4
ffmpeg -loglevel error -y -i out/seg-$COMP/video.mp4 -i public/voz-pedro.mp3 -c:v copy -c:a aac -b:a 160k -movflags +faststart "$OUT"
echo PRONTO; ls -l "$OUT"
