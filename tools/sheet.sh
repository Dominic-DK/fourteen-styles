#!/bin/sh
# 사용: tools/sheet.sh <slug> → .shots/<slug>-sheet.jpg (데스크톱 4장 + 모바일 4장)
cd "$(dirname "$0")/../.shots"; s=$1; set --; f=""; n=0
for i in 1 2 3 4 5 6; do [ -f $s-d$i.jpg ] && { set -- "$@" -i $s-d$i.jpg; f="$f[$n]scale=900:-2[d$n];"; n=$((n+1)); }; done
d=$n; [ $((d%2)) = 1 ] && d=$((d-1)); l=""; i=0; while [ $i -lt $d ]; do l="$l[d$i][d$((i+1))]hstack[r$i];"; i=$((i+2)); done
v=""; i=0; c=0; while [ $i -lt $d ]; do v="$v[r$i]"; i=$((i+2)); c=$((c+1)); done
[ $n != $d ] && f="$f[d$d]nullsink;"
ffmpeg -v error -y "$@" -filter_complex "$f$l${v}vstack=inputs=$c" -frames:v 1 -q:v 4 $s-sheet.jpg
set --; f=""; n=0; for i in 1 2 3 4 5; do [ -f $s-m$i.jpg ] && { set -- "$@" -i $s-m$i.jpg; f="$f[$n]"; n=$((n+1)); }; done
ffmpeg -v error -y "$@" -filter_complex "${f}hstack=inputs=$n" -frames:v 1 -q:v 4 $s-msheet.jpg
