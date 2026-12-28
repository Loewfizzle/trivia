# THE PASSWORD — THE WRITING ON THE SHRINE'S POSTS (THE JAPANESE MORNING — docs/password.md). Offline, run by pack.py: every sign the two columns can
# need (japan-target.zip's writing/<unicode>.png, 200 x 200, black on white) → ONE atlas, signs.webp: each sign brushed as the approved screen has it
# (its writing/how-it-was-painted.py, function write()): 70 % of the post's width, bent round the post (its strokes close up near the post's edges), a
# little worn, dark ink with alpha. The game draws a sign's cell over the post's full width, so the atlas knows nothing of the post's place.
# A cell = CELL px for the post's whole width; the ink's colour + its alpha are in the picture (source-over, no blend mode).
import io, os, zipfile
import numpy as np
from PIL import Image, ImageFilter

SIGNS = '令和年月日一二三四五六七八九十奉納今の合言葉'
CELL, PER_ROW, FRAC = 108, 6, 0.70
INK = (3, 1, 0)                         # (the approved screen's ink: measured on screen-2-shrine.png)
STEP = 12                               # (its alpha in steps of 12 / 255: a third of the bytes less, nothing to see)

def gauss(a, sy, sx):
    def one(a, s, ax):
        r = int(3 * s) + 1; k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
        return np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode='reflect'), k, 'valid'), ax, a)
    return one(one(a, sy, 0), sx, 1)

def sample(g, y, x):
    H, W = g.shape; y0 = np.floor(y).astype(int); x0 = np.floor(x).astype(int); fy = y - y0; fx = x - x0
    at = lambda yy, xx: np.where((yy >= 0) & (yy < H) & (xx >= 0) & (xx < W), g[np.clip(yy, 0, H - 1), np.clip(xx, 0, W - 1)], 0)
    return at(y0, x0) * (1 - fy) * (1 - fx) + at(y0, x0 + 1) * (1 - fy) * fx + at(y0 + 1, x0) * fy * (1 - fx) + at(y0 + 1, x0 + 1) * fy * fx

def build(zip_path, out):
    with zipfile.ZipFile(zip_path) as z:
        names = {os.path.basename(n): n for n in z.namelist() if '/writing/' in '/' + n and n.endswith('.png')}
        have = [c for c in SIGNS if f'{ord(c)}.png' in names]
        glyph = {c: 255 - np.asarray(Image.open(io.BytesIO(z.read(names[f'{ord(c)}.png']))).convert('L')).astype(float) for c in have}
    rows = -(-len(have) // PER_ROW); ink = np.zeros((rows * CELL, PER_ROW * CELL))
    half = CELL / 2; k = 160 / (CELL * FRAC)                                # (glyph units a cell px: the sign's 160 units = 70 % of the post)
    for i, c in enumerate(have):
        g = glyph[c]; ys, xs = np.where(g > 60); gx = (xs.min() + xs.max()) / 2; gy = 100 if c in '二の' else (ys.min() + ys.max()) / 2
        yy, xx = np.mgrid[0:CELL, 0:CELL]; q = np.clip((xx + 0.5 - half) / half, -.999, .999)
        cell = sample(g, gy + (yy + 0.5 - half) * k + q ** 2 * 3, gx + np.arcsin(q) * half * k) / 255
        r, col = divmod(i, PER_ROW); ink[r * CELL:(r + 1) * CELL, col * CELL:(col + 1) * CELL] = cell
    ink = gauss(ink, .75, .75)
    wear = gauss(np.random.default_rng(4).normal(0, 1, ink.shape), 7, 1.6)
    ink = ink * (1 - np.clip(wear / wear.std() - 1.45, 0, 1) * .75)
    a = np.minimum(255, (np.clip(ink, 0, 1) * 255 / STEP).round() * STEP).astype(np.uint8); a[a > 245] = 255
    im = Image.fromarray(np.dstack([np.full(a.shape, v, np.uint8) for v in INK] + [a]), 'RGBA')
    im.save(os.path.join(out, 'signs.webp'), 'WEBP', lossless=True, quality=100, method=6)
    return {'src': 'signs.webp', 'cell': CELL, 'per': PER_ROW, 'signs': ''.join(have)}
