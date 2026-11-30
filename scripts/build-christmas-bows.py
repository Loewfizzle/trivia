"""THE CHRISTMAS PROMENADE — the bench bows (Grok's velvet bow, day + night, pixel-aligned) → assets/city/christmas/bow-{day,night}.webp. The biggest a phone
shows one is ~65 px tall (3×), so 190 px is enough. Resized PREMULTIPLIED (no halo off the clear pixels' colour), the edge's faint fringe cut.
    python scripts/build-christmas-bows.py          (RAW ART OFF GIT: the sources stay in NS_ART_SRC\\christmas-city\\bow)"""
import importlib.util
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('art_src', os.path.join(HERE, 'art_src.py'))
art_src = importlib.util.module_from_spec(_s); _s.loader.exec_module(art_src)
SRC = art_src.source_dir('christmas-city', r'C:\Users\benja\Downloads\grok\christmas-city')
OUT = os.path.join(HERE, '..', 'assets', 'city', 'christmas')
H = 190
for n in ('day', 'night'):
    im = np.asarray(Image.open(os.path.join(SRC, 'bow', f'bow-{n}.png')).convert('RGBA')).astype(np.float32) / 255
    a = np.clip((im[..., 3:] - 0.06) / 0.94, 0, 1)
    pm = np.concatenate([im[..., :3] * a, a], -1)
    w = round(im.shape[1] * H / im.shape[0])
    ch = [np.asarray(Image.fromarray(pm[..., c]).resize((w, H), Image.LANCZOS)) for c in range(4)]
    al = np.clip(ch[3], 0, 1)
    rgb = [np.where(al > 0.004, np.clip(ch[c] / np.maximum(al, 1e-4), 0, 1), 0) for c in range(3)]
    out = Image.fromarray((np.stack(rgb + [al], -1) * 255 + 0.5).astype(np.uint8), 'RGBA')
    p = os.path.join(OUT, f'bow-{n}.webp')
    out.save(p, 'WEBP', quality=90, method=6, exact=False)
    print(n, out.size, os.path.getsize(p))
