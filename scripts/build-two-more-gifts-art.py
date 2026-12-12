# THE TWO MORE GIFTS PASS (Dec 12 2026) — CLEVER GIRL + MISSING TIME (both for the player BILL): the owner's approved pictures →
# assets/vault/gift/<art>.webp, + the pieces their motion needs (what MOVES is js/fx/gift.js — never baked here). RAW ART OFF GIT: the sources live
# in Downloads\NEON\art-src\two-more-gifts\ (copies of the owner's Downloads\grok\clever-girl + the-visitor deliveries — never the originals).
#   python -P -E scripts/build-two-more-gifts-art.py [--debug <dir>]      (dev only — PIL + numpy)
# What it writes:
#   clevergirl(.webp / -strip)        the pictures (1280 × 800 / 1280 × 256 — the strip is the owner's v2: the jaw clear of the gem)
#   clevergirl-flash(-strip)          THE LIGHTNING's LIGHT: the scene as a cold flash would show it — the wet scales' sheen, the wires, the posts, the
#                                     sign, the mist — LIGHT WITH ALPHA (the engine adds it 'lighter' for the split second of a strike; 720 wide)
#   clevergirl-bolt                   THE SIGN's BOLT as electric light (its own shape — it flickers)
#   missingtime(.webp / -strip)       the pictures (the files' working name "the-visitor"; the card is MISSING TIME)
#   missingtime-veins-m / -c(-strip)  THE COSMOS's LIGHTNING as light, split by colour: the magenta / violet veins (m) and the cyan / teal ones (c),
#                                     his head left out — the engine crawls + flickers them and drifts the colour by weighing the two
#   missingtime-gal-l / -r(-strip)    HIS EYES' GALAXIES cut out (RGBA, a soft mask in the galaxy's OWN tilted disc) — the engine turns each in its
#                                     own plane, so the static picture under it never shows a second galaxy
# Prints every box the specs need (js/fx/gift-specs.js holds the same numbers).
import importlib.util, json, math, os, sys
import numpy as np
from PIL import Image, ImageFilter

_s = importlib.util.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = importlib.util.module_from_spec(_s); _s.loader.exec_module(art_src)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = art_src.source_dir('two-more-gifts', None)
OUT = os.path.join(ROOT, 'assets', 'vault', 'gift')
DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
sizes, boxes = {}, {}


def src(name):
    return Image.open(art_src.need(os.path.join(SRC, name))).convert('RGB')


def save(im, name, q=86):
    p = os.path.join(OUT, name + '.webp'); im.save(p, 'WEBP', quality=q, method=6); sizes[name] = os.path.getsize(p) // 1024
    if DEBUG: im.save(os.path.join(DEBUG, name + '.png'))


def hsv(a):
    r, g, b = a[..., 0] / 255, a[..., 1] / 255, a[..., 2] / 255
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    return h, s, mx


def lit(a):
    """light on black (float RGB 0..255) → LIGHT WITH ALPHA: alpha = the brightest channel, the colour divided out (THE CARD PASS's `lit`)"""
    al = a.max(axis=2, keepdims=True)
    rgb = np.where(al > 0, a * 255.0 / np.maximum(al, 1), 0)
    return Image.fromarray(np.concatenate([rgb, al], axis=2).clip(0, 255).astype(np.uint8), 'RGBA')


def blur(m, r):
    """a soft copy of a 0..1 float map"""
    return np.asarray(Image.fromarray((m * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255


def light_on_black(light, name, size=None, q=74, aq=60):
    """a LIGHT plate the engine only ever ADDS ('lighter'): LIGHT WITH ALPHA (alpha = its light). NEVER opaque on black: the effect canvas is
    TRANSPARENT over the card's picture and the GL painter's additive blend adds ALPHA too (ONE + ONE) — an opaque black plate makes the canvas
    opaque and HIDES the picture under it (the first cut did: black wedges + a dimmed card). The alpha is saved LOSSY (alpha_quality) — WebP keeps
    it lossless by default and the rain's grain never packs"""
    im = lit(np.clip(light, 0, 255))
    if size: im = im.resize(size, Image.LANCZOS)
    p = os.path.join(OUT, name + '.webp'); im.save(p, 'WEBP', quality=q, alpha_quality=aq, method=6); sizes[name] = os.path.getsize(p) // 1024
    if DEBUG: im.save(os.path.join(DEBUG, name + '.png'))


def sm(a, b, v):
    u = np.clip((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)


# ================================================================ CLEVER GIRL
cg = src('clever-girl-full.png'); cgs = src('clever-girl-strip-v2.png')
assert cg.size == (1280, 800) and cgs.size == (1280, 256), 'the approved sizes'
save(cg, 'clevergirl'); save(cgs, 'clevergirl-strip')


def flash_plate(im, name, scale):
    """THE LIGHTNING's LIGHT — what a cold blue-white strike would light: everything a little (the mist, the wet ground), the bright EDGES a lot
    (the scales' wet sheen, the wires, the posts' rims, the sign) — the picture's own detail, so the flare is IN the scales, never a box"""
    a = np.asarray(im).astype(np.float32) / 255
    L = a[..., 0] * 0.3 + a[..., 1] * 0.55 + a[..., 2] * 0.15
    det = np.clip(L - blur(L, 3.5), 0, 1)              # (the fine sheen: a scale's wet top, a wire, a raindrop)
    broad = blur(L, 14)                                   # (the mist + the big lit shapes)
    sky = np.linspace(1, 0, im.size[1], dtype=np.float32)[:, None] ** 2.2 * np.ones((1, im.size[0]), np.float32)   # (the clouds lit from above)
    v = 0.06 + 0.7 * L ** 1.05 + 3.0 * det + 0.4 * broad + 0.22 * sky
    C = np.array([200, 222, 255], np.float32)            # (cold blue-white)
    light = np.clip(v, 0, 1)[..., None] * C
    light_on_black(light, name, (round(im.width * scale), round(im.height * scale)) if scale != 1 else None, 60, 40)   # (a split second of light: soft is fine)


flash_plate(cg, 'clevergirl-flash', 0.5625); flash_plate(cgs, 'clevergirl-strip-flash', 0.5625)   # (720 wide)

# THE SIGN's BOLT: the dark bolt on the yellow sign → its shape as electric light (a white-hot core, a yellow glow) in its own small box
BX, BY, BW, BH = 92, 196, 104, 136
a = np.asarray(cg).astype(np.float32)[BY:BY + BH, BX:BX + BW]; h, s, v = hsv(a)
yellow = (h > 35) & (h < 65) & (s > 0.4) & (v > 0.45)
inner = np.zeros(yellow.shape, bool); inner[18:-18, 14:-14] = True   # (the bolt sits inside the sign's yellow, never its edge)
bolt = ((v < 0.3) & inner).astype(np.float32)
bolt = blur(bolt, 0.8)
core = bolt[..., None] * np.array([255, 252, 220], np.float32) * 0.95
glow = blur(bolt, 4)[..., None] * np.array([255, 214, 70], np.float32) * 1.1 + blur(bolt, 10)[..., None] * np.array([255, 190, 40], np.float32) * 0.7
save(lit(np.clip(core + glow, 0, 255)), 'clevergirl-bolt', 84); boxes['clevergirl-bolt'] = [BX, BY, BW, BH]

# ================================================================ MISSING TIME
mt = src('the-visitor-full.png'); mts = src('the-visitor-strip.png')
assert mt.size == (1280, 800) and mts.size == (1280, 256), 'the approved sizes'
save(mt, 'missingtime'); save(mts, 'missingtime-strip')


def veins(im, name, head, scale):
    """THE COSMOS's LIGHTNING: the thin bright saturated lines (never the broad nebula) as light, his HEAD left out (an ellipse — its rim's own
    glow stays), split by hue: m = violet → magenta → pink, c = cyan → teal → green. Each kept in its own colour family, pushed brighter"""
    a = np.asarray(im).astype(np.float32); h, s, v = hsv(a)
    V = v.astype(np.float32)
    ridge = np.clip(V - blur(V, 4), 0, 1)               # (a vein is brighter than what is round it)
    line = sm(0.015, 0.08, ridge) * sm(0.35, 0.6, s) * sm(0.28, 0.55, V)
    W, H = im.size; yy, xx = np.mgrid[0:H, 0:W]
    cx, cy, rx, ry = head
    d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    line *= sm(0.9, 1.02, d)                              # (his head + eyes never crawl)
    m = line * (((h >= 255) & (h <= 350)) | (h < 8)).astype(np.float32)
    c = line * ((h >= 150) & (h < 245)).astype(np.float32)
    for part, col, nm in [(m, np.array([235, 80, 255], np.float32), 'm'), (c, np.array([70, 225, 255], np.float32), 'c')]:
        light = part[..., None] * col * 1.0 + blur(part, 2.2)[..., None] * col * 0.9 + blur(part, 7)[..., None] * col * 0.45
        light_on_black(light, f'{name}-{nm}', (round(W * scale), round(H * scale)) if scale != 1 else None, 78)


veins(mt, 'missingtime-veins', (973, 425, 205, 262), 1)
veins(mts, 'missingtime-strip-veins', (995, 120, 128, 150), 1)


def galaxy(im, name, cx, cy, R, tilt, q):
    """one eye's galaxy cut out: a (2R)² square round its core, alpha = a soft disc in the galaxy's OWN tilted plane (1 inside 0.55 R → 0 at R)"""
    a = np.asarray(im).astype(np.float32)
    x0, y0 = int(round(cx - R)), int(round(cy - R)); n = 2 * int(R)
    crop = a[y0:y0 + n, x0:x0 + n]
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); dx, dy = xx + 0.5 - (cx - x0), yy + 0.5 - (cy - y0)
    u = dx * math.cos(tilt) + dy * math.sin(tilt); w = -dx * math.sin(tilt) + dy * math.cos(tilt)
    r = np.sqrt(u ** 2 + (w / q) ** 2) / R
    al = (1 - sm(0.55, 1.0, r)) * 255
    rgba = np.concatenate([crop, al[..., None]], axis=2).clip(0, 255).astype(np.uint8)
    save(Image.fromarray(rgba, 'RGBA'), name, 88); boxes[name] = [x0, y0, n, n]


# (the cores + their discs, measured on the pictures: tilt = the disc's long axis, q = its short / long)
galaxy(mt, 'missingtime-gal-l', 864, 443, 40, 0.38, 0.5)
galaxy(mt, 'missingtime-gal-r', 1080, 436, 42, -0.5, 0.5)
galaxy(mts, 'missingtime-strip-gal-l', 933, 103, 26, 0.35, 0.5)
galaxy(mts, 'missingtime-strip-gal-r', 1063, 100, 28, -0.6, 0.5)

print(json.dumps({'sizes_kb': sizes, 'boxes': boxes}, indent=1))
