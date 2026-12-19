#!/bin/bash
# THE PASSWORD — a DRAFT: one job rendered small.   bash pw_draft.sh <folder> <job> <stage> <look> [pct] [samples] [extra=…]
B="/c/Users/benja/tools/blender-5.3.1-windows-x64/blender.exe"; O="C:/Users/benja/Downloads/NEON/art-src/password/out/$1"; mkdir -p "$O"
J=$2; S=$3; L=$4; P=${5:-25}; N=${6:-32}; shift 6 2>/dev/null
"$B" -b --factory-startup --disable-autoexec --python pw_scene.py -- $J $S $L $P $N "$O/$J-$S-$L.png" "$@" > "$O/$J-$S-$L.log" 2>&1
grep -E "Error|Traceback|rror:|rendered" "$O/$J-$S-$L.log" | tail -6
