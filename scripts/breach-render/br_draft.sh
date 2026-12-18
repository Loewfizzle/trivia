#!/bin/bash
# BREACH — a DRAFT: one state rendered small + posted + set beside the mock-up.   bash br_draft.sh <folder> <state> [pct] [samples]
B="/c/Users/benja/tools/blender-5.3.1-windows-x64/blender.exe"; O="C:/Users/benja/Downloads/NEON/art-src/breach/out/$1"; mkdir -p "$O"
S=${2:-off}; P=${3:-33}; N=${4:-48}
"$B" -b --factory-startup --disable-autoexec --python br_scene.py -- $S $P $N "$O/$S.png" > "$O/$S.log" 2>&1
grep -E "Error|Traceback|rror:|rendered|Time" "$O/$S.log" | tail -8
python br_post.py "$O/$S.png" "$O/$S-post.png"
