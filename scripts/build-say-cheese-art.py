# THE SAY CHEESE PASS (Dec 15 2026) — SAY CHEESE, a 1-of-1 LEGENDARY gift card: the owner's approved pictures (AS IS — no repaint, no retouch, no crop
# beyond the card's own cover) → assets/vault/gift/<art>.webp, + the pieces its motion needs (what MOVES is js/fx/gift.js — never baked here).
# RAW ART OFF GIT: the sources live in Downloads\NEON\art-src\say-cheese\ (copies of the owner's Downloads\grok\say-cheese delivery — never the
# originals; say-cheese-A/B/C + the _BACKUP-brick files were not his pick and are not used).
#   python -P -E scripts/build-say-cheese-art.py [--debug <dir>]      (dev only — PIL + numpy)
# What it writes:
#   cheese(.webp / -strip)   the pictures (1280 × 800 — plate + flash + hero composited by the artist; 1280 × 256 — the strip, its OWN picture: the hero
#                            at 78 % across, the left 45 % dark for the name)
#   cheese-flash             THE FLASH: the artist's own flash layer (the white star burst + the white / gold sparkles — pixel-exact over the full
#                            card) as LIGHT WITH ALPHA (the engine adds it 'lighter' for the pop; 720 wide — it is soft light)
#   cheese-hero              THE HERO for the bounce: the artist's hero layer cut to its SOLID pixels (its soft yellow halo left out — the picture
#                            under it keeps that; a redraw of the halo would double it), in its own box (HERO_BOX)
#   cheese-wink              THE WINK: a patch the size of his right eye + its shadow, filled with his OWN yellow (copied from the plain yellow
#                            between his eyes), the eye closed to a line on it — sized from the eye MEASURED on the hero layer, never a guess
# Prints every box the specs need (js/fx/gift-specs.js holds the same numbers).
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

_s = importlib.util.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = importlib.util.module_from_spec(_s); _s.loader.exec_module(art_src)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = art_src.source_dir('say-cheese', None)
OUT = os.path.join(ROOT, 'assets', 'vault', 'gift')
DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
sizes, boxes = {}, {}


def src(name, mode='RGB'):
    return Image.open(art_src.need(os.path.join(SRC, name))).convert(mode)


def save(im, name, q=86, aq=None):
    p = os.path.join(OUT, name + '.webp')
    if aq is None: im.save(p, 'WEBP', quality=q, method=6)
    else: im.save(p, 'WEBP', quality=q, alpha_quality=aq, method=6)
    sizes[name] = os.path.getsize(p) // 1024
    if DEBUG: im.save(os.path.join(DEBUG, name + '.png'))


full = src('say-cheese-full.png'); strip = src('say-cheese-strip.png')
hero = src('say-cheese-hero.png', 'RGBA'); flash = src('say-cheese-flash.png', 'RGBA')
assert full.size == (1280, 800) and strip.size == (1280, 256), 'the approved sizes'
assert hero.size == (1280, 800) and flash.size == (1280, 800), 'the layers sit pixel-exactly over the full card'
save(full, 'cheese'); save(strip, 'cheese-strip')

# ---- THE FLASH: the layer is white / gold light with its own alpha → premultiplied light → LIGHT WITH ALPHA (alpha = the brightest channel)
f = np.asarray(flash).astype(np.float32)
light = f[..., :3] * (f[..., 3:4] / 255)
al = light.max(axis=2, keepdims=True)
rgb = np.where(al > 0, light * 255.0 / np.maximum(al, 1), 0)
fl = Image.fromarray(np.concatenate([rgb, al], axis=2).clip(0, 255).astype(np.uint8), 'RGBA').resize((720, 450), Image.LANCZOS)
save(fl, 'cheese-flash', 70, 50)

# ---- THE HERO: his SOLID pixels (the halo's soft alpha out), in his own box
h = np.asarray(hero).copy()
a = h[..., 3].astype(np.float32)
core = np.clip((a - 150) / (230 - 150), 0, 1)          # (the outline's anti-aliased edge kept; the soft halo — alpha < 150 — out)
ys, xs = np.nonzero(core > 0)
HX, HY, HX1, HY1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
h[..., 3] = (core * 255).astype(np.uint8)
save(Image.fromarray(h, 'RGBA').crop((HX, HY, HX1, HY1)), 'cheese-hero', 86, 90)
boxes['cheese-hero'] = [HX, HY, HX1 - HX, HY1 - HY]

# ---- THE EYES, measured on the hero layer: the black squares (dark + solid) between his outline and his mouth
reg = h[260:370, 740:970].astype(int)
blk = (reg[..., :3].max(axis=2) < 45) & (reg[..., 3] > 250)
cols = np.nonzero(blk.sum(0))[0]
split = [c for i, c in enumerate(cols[1:]) if c - cols[i] > 3][0]
eyes = []
for lo, hi in ((cols.min(), cols[cols < split].max()), (split, cols.max())):
    sub = blk[:, lo:hi + 1]; yy = np.nonzero(sub.sum(1))[0]
    eyes.append([int(lo) + 740, int(yy.min()) + 260, int(hi - lo) + 1, int(yy.max() - yy.min()) + 1])
boxes['eye-l'], boxes['eye-r'] = eyes
ex, ey, ew, eh = eyes[1]                                  # (the RIGHT eye winks — his left)
SH = 9                                                     # (the eye's drop shadow: down-right, measured on the layer ~8 px)
PAD = 4
WX, WY, WW, WH = ex - PAD, ey - PAD, ew + SH + PAD * 2, eh + SH + PAD * 2
# his own yellow: the plain band BETWEEN his eyes (right of the left eye's shadow, left of the right eye), tiled to the patch's size
lx = eyes[0][0] + eyes[0][2] + SH + 2
band = h[WY:WY + WH, lx:ex - 2, :3]
assert band.shape[1] >= 20, 'a band of plain yellow between the eyes'
fill = np.concatenate([band, band[:, ::-1], band], axis=1)[:, :WW]
patch = np.zeros((WH, WW, 4), np.uint8); patch[..., :3] = fill
# a soft edge (4 px) so the patch melts into the yellow round it
m = np.ones((WH, WW), np.float32)
for k in range(PAD):
    v = (k + 0.5) / PAD
    m[k, :] = np.minimum(m[k, :], v); m[-1 - k, :] = np.minimum(m[-1 - k, :], v); m[:, k] = np.minimum(m[:, k], v); m[:, -1 - k] = np.minimum(m[:, -1 - k], v)
patch[..., 3] = (m * 255).astype(np.uint8)
pim = Image.fromarray(patch, 'RGBA')
# the eye CLOSED: a line the eye's width across its lower half (square, like the art's eyes), tilted as the eye is, its brown shadow under it
S4 = 4                                                     # (drawn at 4× + scaled down: an anti-aliased edge like the art's)
big = Image.new('RGBA', (WW * S4, WH * S4), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
tilt = -0.06                                               # (the eyes sit a few degrees off level — the line follows)
cx0, cx1, cyl = PAD, PAD + ew, PAD + eh * 0.6
lh = max(6, round(eh * 0.21))
def bar(dx, dy, col):
    d.polygon([((x + dx) * S4, (y + dy) * S4) for x, y in [(cx0, cyl), (cx1, cyl + tilt * ew), (cx1, cyl + tilt * ew + lh), (cx0, cyl + lh)]], fill=col)
bar(SH - 1, SH - 2, (156, 84, 14, 255))                    # (the art's own eye-shadow brown)
bar(0, 0, (6, 6, 8, 255))
pim.alpha_composite(big.resize((WW, WH), Image.LANCZOS))
save(pim, 'cheese-wink', 92, 100)
boxes['cheese-wink'] = [WX, WY, WW, WH]

print(json.dumps({'sizes_kb': sizes, 'boxes': boxes}))
