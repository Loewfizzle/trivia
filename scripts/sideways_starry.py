"""SIDEWAYS U8 — THE STARRY NIGHT's pictures (docs/sideways.md "U8"): read by build-sideways-assets.py (the two gears) + build-sideways-districts.py
(fog, snow, storm). The delivery, Downloads\\grok\\sideways\\sky\\starry\\, is only READ:
  starry-1 · starry-2 · starry-fog · starry-snow · starry-storm (.webp, 1280 x 720, horizon at row 551) → the night's five skies
  melt-gold · melt-coral · melt-fog · melt-snow · melt-storm (.webp, 960 x 540, horizon at 80 %) → the sunset's painted versions, seen only at NUCLEAR
  each with its -flow.webp (160 x 90: red = right, green = down, 128 = zero, blue = how much a spot may move) → <sky>-flow.webp
CALM: behind the score's corner (an upright phone shows the whole picture across: the block sits at 68 … 88 % of it) the strokes are softened and held
under a brightness, so that white and gold read at least as well as over the skies before; the flow is held back there too."""
import os
import numpy as np
from PIL import Image, ImageFilter

SRC = os.path.join(os.path.expanduser('~'), 'Downloads', 'grok', 'sideways', 'sky', 'starry')
HZ = {'night': 551 / 720, 'day': 576 / 720}
# a night sky → (how much of a softened copy lies over the strokes, its blur in px, how bright the sky may be there on average (luminance): the number · the gold STREAK line, the hue it darkens toward)
CALM = {'starry-1': (0.3, 8, 0.12, 0.11), 'starry-2': (0.9, 26, 0.065, 0.045), 'starry-fog': (0.25, 8, 0.085, 0.05, 0x6a2cc4), 'starry-snow': (0.25, 8, 0.075, 0.062, 0x2468c0), 'starry-storm': (0.3, 8, 0.075, 0.07, 0x147aa6)}


def _lin(v): return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
def _srgb(v): return np.where(v <= 0.0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - 0.055)
def _step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def mask(w, h, look):
    """1 behind the score's block, a wide soft way in (it reads as a darker part of the sky, never as a patch), open to the right"""
    y, x = np.mgrid[0:h, 0:w]; u = (x + 0.5) / w; v = (y + 0.5) / h / HZ[look]
    return _step(0.5, 0.7, u) * _step(0.0, 0.14, v) * _step(1.0, 0.76, v), v


def bare(path):
    """a .webp's picture alone (the delivery's notes on how it was made are half its extra weight): the VP8 chunk as it is, not a pixel touched"""
    b = open(path, 'rb').read(); i = 12
    while i + 8 <= len(b):
        n = int.from_bytes(b[i + 4:i + 8], 'little')
        if b[i:i + 4] in (b'VP8 ', b'VP8L'):
            c = b[i:i + 8 + n + (n & 1)]; return b'RIFF' + (4 + len(c)).to_bytes(4, 'little') + b'WEBP' + c
        i += 8 + n + (n & 1)
    raise AssertionError(path)


def night(name, out):
    im = Image.open(os.path.join(SRC, f'{name}.webp')).convert('RGB'); assert im.size == (1280, 720), f'{name}: {im.size}'
    (k, blur, cap, gold), hue = CALM[name][:4], CALM[name][4:]; m, v = mask(1280, 720, 'night'); m = m[..., None]
    a = np.asarray(im).astype(np.float64) / 255; s = np.asarray(im.filter(ImageFilter.GaussianBlur(blur))).astype(np.float64) / 255
    c = _lin(a * (1 - m * k) + s * m * k); lum = lambda q: q @ np.array([0.2126, 0.7152, 0.0722])
    wide = lum(_lin(np.asarray(im.filter(ImageFilter.GaussianBlur(26))).astype(np.float64) / 255))[..., None]
    top = (cap + (gold - cap) * _step(0.45, 0.62, v))[..., None]
    c = c * (1 + m * (np.minimum(1, top / np.maximum(wide, 1e-6)) - 1)); L = lum(c)[..., None]
    c = np.maximum(L + (c - L) * (1 + 0.25 * m), 0)      # (darker, never greyer)
    for h in hue:
        t = _lin(np.array([h >> 16, h >> 8 & 255, h & 255]) / 255); c = c + (t * L / lum(t) - c) * 0.6 * m * np.clip(1.4 - top / np.maximum(wide, 1e-6), 0, 1)
    c = c * (1 + m * (1.6 * top * np.tanh(L / (1.6 * top)) / np.maximum(L, 1e-6) - 1))      # (no single stroke stands out of it)
    o = Image.fromarray((np.clip(_srgb(c), 0, 1) * 255 + 0.5).astype(np.uint8)); o.save(out, 'WEBP', quality=88, method=6, use_sharp_yuv=True)
    flow(name, out, 'night')
    return np.asarray(Image.open(out).convert('RGB'))


def flow(name, out, look):
    im = Image.open(os.path.join(SRC, f'{name}-flow.webp')).convert('RGB'); assert im.size == (160, 90), f'{name}-flow: {im.size}'
    a = np.asarray(im).astype(np.float64).copy(); m, _ = mask(160, 90, look); a[..., 2] *= 1 - 0.6 * m
    o = Image.fromarray((a + 0.5).astype(np.uint8)); p = out.replace('.webp', '-flow.webp'); o.save(p, 'WEBP', quality=92, method=6)


def melt(name, sky):
    """the day sky's painted version → <sky>-melt.webp + <sky>-melt-flow.webp"""
    im = Image.open(os.path.join(SRC, f'{name}.webp')); assert im.size == (960, 540), f'{name}: {im.size}'
    out = sky.replace('.webp', '-melt.webp'); open(out, 'wb').write(bare(os.path.join(SRC, f'{name}.webp'))); flow(name, out, 'day')
