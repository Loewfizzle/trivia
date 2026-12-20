# BREACH — THE FILES (P3 — docs/breach.md "THE WIN"): the six win photos, web-sized + NEUTRAL (file-1.webp … file-6.webp).
#   python -I scripts/build-breach-files.py [<source folder>]      (default: the owner's delivery folder, outside the repo)
# P4a — THE SECRET FILES: the photos NEVER enter the repo or the site again — they are written OUTSIDE it (Downloads\NEON\breach-files-web),
# then SEALED with the server's key by `node scripts/build-breach-files.mjs` (api/_data/breach/f1.bin … f6.bin — docs/breach.md "THE SECRET FILES").
# THE PUBLIC REPO RULE: the sources' names, places, coordinates and scene ids never enter this repo — not in a file name, a comment or the
# pictures' own metadata (PIL writes no EXIF / XMP unless asked: tests/breach-lab.test.mjs reads every file's chunks). The game makes the
# look (green, grain, line by line) — the pictures ship plain. A picture is at most 1170 px a side (a 390 pt phone at 3x).
import os, sys
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'breach', 'places')
OUT = os.path.join(os.path.expanduser('~'), 'Downloads', 'NEON', 'breach-files-web')     # (P4a: OUTSIDE the repo — the sealer reads them from here)
os.makedirs(OUT, exist_ok=True)
SIDE = 1170
# a crop (left, top, size) in the source's own pixels — None = the whole square as delivered. FILE 3: the subject is small in the frame:
# a ~700 px square round it (up-left of the middle) still reads sharp at 390 pt (the delivery's own note)
CROP = {3: (447, 616, 700)}

for n in range(1, 7):
    im = Image.open(os.path.join(SRC, f'place-{n}.jpg')).convert('RGB')
    if n in CROP:
        x, y, s = CROP[n]; im = im.crop((x, y, x + s, y + s))
    w, h = im.size; s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    if s > SIDE: im = im.resize((SIDE, SIDE), Image.LANCZOS)
    out = os.path.join(OUT, f'file-{n}.webp')
    im.save(out, 'WEBP', quality=76, method=6)        # (no exif=, no xmp=: the file carries no metadata)
    print(f'file-{n}.webp', im.size, os.path.getsize(out) // 1024, 'KB')
