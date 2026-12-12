# THE TWO GIFTS PASS (Dec 10 2026) — PAID POOPER + ZARK LOPEZ: the owner's approved Grok pictures → assets/vault/gift/<art>.webp, + the
# pieces their motion needs (what MOVES is js/fx/gift.js — never baked here). RAW ART OFF GIT: the sources live in
# Downloads\NEON\art-src\two-gifts\ (copies of the owner's Downloads\grok\paid-pooper + zark-lopez deliveries — never the originals).
#   python -P -E scripts/build-two-gifts-art.py [--debug <dir>]      (dev only — PIL + numpy)
# What it writes:
#   paidpooper(.webp / -strip)      the pictures (1280 × 800 / 1280 × 256)
#   paidpooper-uv(-strip)           THE BLACKLIGHT PLATE: the pink paint + the cyan glow + the tally marks as neon light on black, cut to LIGHT
#                                   WITH ALPHA (the engine adds it 'lighter' while THE STALL LIGHT is out — black adds nothing)
#   zark(.webp / -strip)            the pictures
#   zark-man(-strip)                HIM cut out (RGBA, his box only): the picture's own pixels inside his cyan outline — the turning rays are
#                                   drawn first, he goes back over them (THE SEEING-STARS CARD's method), so no ray ever crosses him
#   zark-line(-strip)               THE CYAN OUTLINE as light (LIGHT WITH ALPHA) — it breathes with the sunburst
# Prints every box the specs need (js/fx/gift-specs.js holds the same numbers).
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

_s = importlib.util.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = importlib.util.module_from_spec(_s); _s.loader.exec_module(art_src)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = art_src.source_dir('two-gifts', None)
OUT = os.path.join(ROOT, 'assets', 'vault', 'gift')
DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
sizes, boxes = {}, {}


def src(name):
    return Image.open(art_src.need(os.path.join(SRC, name))).convert('RGB')


def save(im, name, q=86):
    p = os.path.join(OUT, name + '.webp'); im.save(p, 'WEBP', quality=q, method=6); sizes[name] = os.path.getsize(p) // 1024


def dbg(im, name):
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
    """a soft copy of a 0..1 mask"""
    return np.asarray(Image.fromarray((m * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255


def grow(m, px):
    """the mask grown by px (a max filter)"""
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(px * 2 + 1))) > 127


# ---- PAID POOPER — THE BLACKLIGHT PLATE (the mock-blackout.png look): in the dark the pink graffiti, the cyan glow + the tally marks glow
def uv_plate(im, name, half):
    a = np.asarray(im).astype(np.float32); h, s, v = hsv(a)
    pink = ((h > 295) & (h < 352) & (s > 0.5) & (v > 0.38)).astype(np.float32)   # (magenta paint only — his skin's hue is 0–30)
    cyan = ((h > 172) & (h < 215) & (s > 0.32) & (v > 0.3)).astype(np.float32)
    pink *= np.clip((v - 0.3) / 0.5, 0, 1); cyan *= np.clip((v - 0.25) / 0.55, 0, 1)
    P = np.array([255, 24, 168], np.float32); C = np.array([40, 225, 255], np.float32)   # (hot magenta + cyan — kept under the clip, so never washed to white)
    light = pink[..., None] * P * 0.72 + blur(pink, 6)[..., None] * P * 0.5 + blur(pink, 18)[..., None] * P * 0.38
    light += cyan[..., None] * C * 0.7 + blur(cyan, 8)[..., None] * C * 0.42
    out = lit(np.clip(light, 0, 255))
    if half: out = out.resize((out.width // 2, out.height // 2), Image.LANCZOS)
    dbg(out, name); save(out, name, 82)


# (THE TWO MORE GIFTS PASS, Dec 12 — the owner's approved strip v7: the left 55 % plain stall for the plate at its full size, DIME / WAS / HERE at
#  57–72 % across, his face smaller at ~72–91 %; the full card unchanged)
pp = src('stall-graffiti-full-v4-pink.png'); pps = src('stall-graffiti-strip-v7.png')
assert pp.size == (1280, 800) and pps.size == (1280, 256), 'the approved sizes'
save(pp, 'paidpooper'); save(pps, 'paidpooper-strip')
uv_plate(pp, 'paidpooper-uv', True); uv_plate(pps, 'paidpooper-strip-uv', False)


# ---- ZARK LOPEZ — HIM cut out along his own cyan outline + the outline as light
def zark(im, name, gaps, seeds, loose=False):
    a = np.asarray(im).astype(np.float32); h, s, v = hsv(a)
    cyan = (h > 168) & (h < 222) & (s > 0.22) & (v > 0.42)
    near = (h > 160) & (h < 230) & (s > 0.12) & (v > 0.36) if loose else cyan   # (the cap's top-right: a paler cyan)
    wall = grow(near.astype(np.float32), 3 if loose else 2)
    W, H = im.size
    bar = Image.new('L', (W, H), 0)   # (the outline's open ends — his sleeve, his far shoulder at the edge: closed by straight walls, so the flood never runs into him)
    for gap in gaps: ImageDraw.Draw(bar).line(gap, fill=255, width=7)
    wall |= np.asarray(bar) > 0
    fill = Image.fromarray(np.where(wall, 255, 0).astype(np.uint8), 'L').copy()   # (a copy: an image over a numpy buffer is read-only — the fill would do nothing)
    for sd in seeds: ImageDraw.floodfill(fill, sd, 128, thresh=0)
    bg = np.asarray(fill) == 128
    man = ~bg
    ys, xs = np.where(man); x0, y0 = int(xs.min()), int(ys.min())
    # the edge: soft by a pixel (the rays meet the outline's outer rim — never a stair step)
    al = np.clip(blur(man.astype(np.float32), 1.1) * 1.6 - 0.3, 0, 1)
    rgba = np.concatenate([a, al[..., None] * 255], axis=2).clip(0, 255).astype(np.uint8)
    cut = Image.fromarray(rgba, 'RGBA').crop((x0, y0, W, H))
    dbg(cut, name + '-man'); save(cut, name + '-man', 84); boxes[name + '-man'] = [x0, y0, W - x0, H - y0]
    # the outline as light: its own cyan, a white-hot core, a soft halo
    m = cyan.astype(np.float32) * np.clip((v - 0.35) / 0.4, 0, 1)
    C = np.array([90, 235, 255], np.float32)
    light = m[..., None] * np.array([200, 250, 255], np.float32) * 0.9 + blur(m, 3)[..., None] * C * 1.2 + blur(m, 9)[..., None] * C * 0.7
    ys, xs = np.where(light.max(axis=2) > 6); lx0, ly0 = max(0, int(xs.min()) - 4), max(0, int(ys.min()) - 4)
    line = lit(np.clip(light, 0, 255)).crop((lx0, ly0, W, H))
    dbg(line, name + '-line'); save(line, name + '-line', 82); boxes[name + '-line'] = [lx0, ly0, W - lx0, H - ly0]
    if DEBUG:
        prev = np.asarray(im).astype(np.float32).copy(); prev[bg] = prev[bg] * 0.3 + np.array([0, 255, 0]) * 0.7
        Image.fromarray(prev.clip(0, 255).astype(np.uint8)).save(os.path.join(DEBUG, name + '-mask.png'))


zk = src('zark-lopez-full-v2.png'); zks = src('zark-lopez-strip-v2.png')
assert zk.size == (1280, 800) and zks.size == (1280, 256), 'the approved sizes'
save(zk, 'zark'); save(zks, 'zark-strip')
zark(zk, 'zark', [[(628, 436), (628, 800)], [(1208, 604), (1279, 634)], [(998, 186), (1036, 198)]], [(1270, 5), (700, 40), (1270, 520), (5, 5), (760, 535)], loose=True)
zark(zks, 'zark-strip', [[(617, 152), (617, 256)]], [(1275, 5), (700, 20), (5, 5), (1275, 250), (780, 240)])

print(json.dumps({'sizes_kb': sizes, 'boxes': boxes}, indent=1))
