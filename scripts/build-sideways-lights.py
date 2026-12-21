"""SIDEWAYS CARDS — THE LIGHT PLATES (THE CARDS MOVE, Dec 21 — docs/vault.md "SIDEWAYS's THREE CARDS"; js/fx/sw-cards.js draws them).

Each card's moving light is ITS OWN PICTURE's light: the neon rings, the wet road's reflections, the tail lights, the fire, the gold — cut out of
assets/vault/sw/<art>.webp (the baked art, in the repo) as LIGHT WITH ALPHA, at half size, packed into ONE sheet a card
(assets/vault/sw/sw-<card>-light.webp) and drawn 'lighter' over the very pixels it came from. So every light sits on its spot in the picture and no
box or seam can show: a part fades to clear before its edge, and the pieces of one light (the rings, the road's bands, the gem's facets) are cut with
windows that ADD UP TO ONE — a wave crossing them has no steps. The car is cut out of every plate that passes behind it.
The plates also carry the full card's own top / bottom / left fades (css/vault.css .vl-fcm-sw-*: art rows 0-118 + 602-720, columns 0-224 — every strip
crop lies inside them, so one set serves both) and, for END OF THE LINE's strip, its right-edge fade (the `s` twins of the rings).

  python -P -E scripts/build-sideways-lights.py [previewDir]     (numpy + Pillow; writes the sheets + the GENERATED block in js/fx/sw-specs.js)
"""
import io, os, re, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ART = os.path.join(ROOT, 'assets', 'vault', 'sw')
SPECS = os.path.join(ROOT, 'js', 'fx', 'sw-specs.js')
W, H = 1280, 720
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)


def art(name):
    return np.asarray(Image.open(os.path.join(ART, name + '.webp')).convert('RGB')).astype(np.float32) / 255


def blur(a, s):
    r = max(1, int(s * 3)); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k = (k / k.sum()).astype(np.float32)
    for ax in (0, 1):
        pad = [(0, 0)] * a.ndim; pad[ax] = (r, r); b = np.pad(a, pad, mode='edge'); out = np.zeros_like(a)
        for i, w in enumerate(k):
            sl = [slice(None)] * a.ndim; sl[ax] = slice(i, i + a.shape[ax]); out += w * b[tuple(sl)]
        a = out
    return a


def poly(pts, soft=1.2):
    im = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(im).polygon([(x * 2, y * 2) for x, y in pts], fill=255)
    return blur(np.asarray(im.resize((W, H), Image.BOX)).astype(np.float32) / 255, soft)


def ss(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def gauss(cx, cy, rx, ry=None):
    ry = ry or rx; return np.exp(-0.5 * (((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2))


def tint(a, rgb):
    return a[..., None] * np.array(rgb, np.float32)


# the full card's own fades (its CSS gradients in art px)
FADE = np.clip(Y / 118, 0, 1) * np.clip((720 - Y) / 118, 0, 1) * np.clip(X / 224, 0, 1)


class Sheet:
    def __init__(self, name, width):
        self.name, self.width, self.parts = name, width, []

    def add(self, key, light, lo=0.02, k=2):
        """light: H x W x 3 (0..1+) -> its lit box at 1 / k (2 = the picture's own detail, 4 = a soft wash), as light with alpha"""
        light = np.clip(light * FADE[..., None], 0, 1)
        m = light.max(2) > lo; ys, xs = np.where(m)
        q = ~(k - 1); x0, x1, y0, y1 = max(0, xs.min() - k) & q, min(W, (xs.max() + 2 * k) & q), max(0, ys.min() - k) & q, min(H, (ys.max() + 2 * k) & q)
        c = light[y0:y1, x0:x1]; c = c.reshape((y1 - y0) // k, k, (x1 - x0) // k, k, 3).mean((1, 3))
        c = c * np.clip((c.max(2, keepdims=True) - lo * 0.5) / lo, 0, 1)
        self.parts.append([key, c, x0, y0, k]); return self

    def dark(self, key, alpha, k=4):
        """a shade (black with alpha): what a ring wears between two waves"""
        n = len(self.parts); self.add(key, np.repeat(alpha[..., None], 3, 2), k=k); self.parts[n].append(True); return self

    def pack(self):
        sky = np.full(self.width, 2); self.at = {}                                          # (a skyline: each part, tallest first, where it sits lowest)
        for key, c, x0, y0, k, *_ in sorted(self.parts, key=lambda p: (-p[1].shape[0], -p[1].shape[1])):
            h, w = c.shape[:2]; tops = np.array([sky[x:x + w + 2].max() for x in range(2, self.width - w - 1)]); x = int(tops.argmin()); y = int(tops[x]); x += 2
            self.at[key] = (x, y, w, h, x0, y0, k); sky[x:x + w + 2] = y + h + 2
        self.h = int(sky.max())
        L = np.zeros((self.h, self.width, 3), np.float32); D = np.zeros((self.h, self.width), bool)
        for key, c, *o in self.parts:
            x, y, w, h = self.at[key][:4]; L[y:y + h, x:x + w] = c; D[y - 1:y + h + 1, x - 1:x + w + 1] = len(o) > 3
        A = L.max(2); rgb = np.where(A[..., None] > 0, L / np.maximum(A[..., None], 1e-4), 0)
        # (clear pixels take their neighbours' colour: no dark fringe through the lossy encoder)
        w = (A > 0.02).astype(np.float32); f = rgb * w[..., None]
        for s in (2, 6, 20):
            bw = blur(w, s); bf = blur(f, s); fill = bf / np.maximum(bw[..., None], 1e-4); rgb = np.where((A > 0.02)[..., None], rgb, np.where((bw > 1e-3)[..., None], fill, rgb)); w = np.maximum(w, (bw > 1e-3)); f = rgb * w[..., None]
        rgb[D] = 0
        im = Image.fromarray((np.clip(np.dstack([rgb, A]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
        path = os.path.join(ART, f'sw-{self.name}-light.webp'); im.save(path, 'WEBP', quality=80, alpha_quality=88, method=6)
        print(f'assets/vault/sw/sw-{self.name}-light.webp  {self.width} x {self.h}  {os.path.getsize(path) / 1024:.1f} KB  {len(self.parts)} parts')
        return im


def bands(v, n):
    """n windows over a coordinate v (0 .. n-1) that add up to one"""
    return [np.clip(1 - np.abs(v - i), 0, 1) if 0 < i < n - 1 else (np.clip(1 - v, 0, 1) if i == 0 else np.clip(v - (n - 2), 0, 1)) for i in range(n)]


# ------------------------------------------------------------------ END OF THE LINE
# the picture's own rings, fitted on its pixels (centre x, y, radius x, y — outermost first; the last three = the blaze round the light's end)
RINGS = [[1049.9, 274.4, 190.6, 193.5], [1048.7, 276.1, 170.7, 173.5], [1059.2, 278.2, 141.5, 142.8], [1068.7, 281.7, 116.0, 117.7], [1080.6, 284.6, 95.0, 97.2],
         [1090.1, 288.8, 78.8, 83.3], [1102.0, 293.6, 68.0, 72.5], [1109.6, 294.0, 58.5, 61.5], [1115.2, 294.4, 48.6, 51.6], [1119.6, 295.4, 40.8, 45.0], [1125.0, 296.0, 34.6, 38.0], [1130.6, 296.4, 26.0, 28.6], [1136.6, 296.8, 16.6, 18.0]]
END = (1145, 297)
CAR_E = [(832, 384), (838, 374), (848, 367), (846, 356), (850, 351), (866, 351), (868, 358), (882, 349), (896, 338), (910, 330), (928, 326), (960, 324.5), (1010, 324.5), (1046, 327), (1072, 332), (1096, 343), (1118, 353), (1136, 359.5),
         (1160, 360), (1194, 363), (1200, 369), (1194, 375), (1184, 375), (1202, 386), (1210, 414), (1200, 436), (1187, 452), (1183, 466), (1150, 474), (960, 478), (900, 476), (886, 462), (878, 440), (856, 442), (842, 436), (833, 420)]


def end_of_line():
    a = art('end-of-line'); S = Sheet('endofline', 720); car = poly(CAR_E); behind = 1 - car
    sat = np.clip(a.max(2) - a.min(2), 0, 1); lum = a.max(2)
    # u = which ring a pixel stands on (0 = the mouth .. 12 = the end): the ellipse of the family through it, by bisection
    R = np.array(RINGS, np.float32); lo = np.zeros((H, W), np.float32); hi = np.full((H, W), 12, np.float32)
    def val(u):
        i = np.clip(u.astype(int), 0, 11); f = (u - i)[..., None]; e = R[i] * (1 - f) + R[i + 1] * f
        return ((X - e[..., 0]) / e[..., 2]) ** 2 + ((Y - e[..., 1]) / e[..., 3]) ** 2
    for _ in range(18):
        mid = (lo + hi) / 2; inside = val(mid) < 1; lo = np.where(inside, mid, lo); hi = np.where(inside, hi, mid)
    u = (lo + hi) / 2
    out = np.sqrt(val(np.zeros((H, W), np.float32))); mouth = 1 - ss(1.0, 1.2, out)       # (past the mouth's ring: its bloom on the wall, then nothing)
    floor = 1 - ss(0, 10, Y - np.interp(X, [840, 866, 1010, 1100, 1145, 1165, 1222, 1262], [338, 341, 322, 312, 330, 322, 342, 344]))   # (the road starts under the rings' feet)
    zone = mouth * floor * behind
    tube = a * np.clip((lum - 0.42) / 0.4, 0, 1)[..., None] * (mouth * floor)[..., None]     # the neon itself
    # a lit ring: its core white-hot, its colour thrown on the tunnel's wall (three blooms), the wall's own ribs picked out
    hot = np.clip(tube * 1.15 + (tube.min(2, keepdims=True) + 0.25) * np.clip((lum - 0.72) / 0.25, 0, 1)[..., None] * (mouth * floor)[..., None] * 0.7, 0, 1)
    # (toward the end the rings crowd: their blooms shrink with them + each keeps ITS colour — cyan, magenta, cyan … — or the wave is a white disc)
    deep = ss(4.5, 8.5, u); cy, mg = np.array([0.16, 0.8, 1], np.float32), np.array([1, 0.3, 0.86], np.float32)
    odd = (0.5 - 0.5 * np.cos(np.pi * u))[..., None]; own = (cy * (1 - odd) + mg * odd) * np.clip((lum - 0.3) * 1.25, 0, 0.92)[..., None]
    far = hot * 0.95 + blur(tube, 2.4) * 0.75 + blur(tube, 7) * 0.9 + blur(tube, 15) * 0.55 + a * sat[..., None] * 0.35
    near = own * 0.9 + np.clip(lum - 0.78, 0, 1)[..., None] * 0.6
    L = np.clip(far, 0, 1) * (1 - deep[..., None]) + near * deep[..., None]
    side = 1 - 0.86 * ss(1132, 1168, X) * ss(1.2, 3.6, u)                                    # (their right sides stand almost on each other)
    L = L * (zone * side)[..., None]
    fade = 1 - np.clip((X - 1158) / 128, 0, 1)                                               # (the strip's right-edge fade, css/vault.css)
    for i, w in enumerate(bands(u, 13)):
        S.add(f'r{i}', L * w[..., None] * 1.05)
        if i < 6: S.add(f's{i}', L * (w * fade)[..., None] * 1.05)
        if i < 10: S.dark(f'd{i}', w * zone * 0.98)
    # the light at the end: its glow in the tunnel, never over the car
    g = tint(gauss(*END, 9) * 1.0 + gauss(*END, 26) * 0.55, (0.86, 0.97, 1)) + tint(gauss(*END, 60, 46) * 0.42, (0.35, 0.78, 1))
    S.add('end', g * (behind * mouth)[..., None], k=4)
    # THE TAIL LIGHTS: the two bars burning + their bloom on the car (the one light that belongs to it)
    red = np.clip((a[..., 0] - 0.45) / 0.5, 0, 1) * np.clip((a[..., 0] - a[..., 2] - 0.12) / 0.3, 0, 1)
    for k, (x0, x1) in {'tl': (946, 1026), 'tr': (1130, 1204)}.items():
        b = red * ((X > x0) & (X < x1) & (Y > 390) & (Y < 420)); bar = a * b[..., None]
        S.add(k, bar * 0.9 + tint(blur(b, 3) * 0.7 + blur(b, 9) * 0.8 + blur(b, 24) * 1.0, (1, 0.13, 0.1)) + tint(np.clip(b - 0.5, 0, 1), (0.6, 0.35, 0.3)))
    # ... and what they throw on the wet road behind him
    road = ss(464, 486, Y) * (1 - poly(CAR_E, 3)); warm = road * ss(880, 960, X + (Y - 470) * 0.25) * np.clip((a[..., 0] - a[..., 1]) * 1.6, 0, 1)
    S.add('tref', a * warm[..., None] * 1.25)
    # THE RIM: the wave coming past him lights his roof's edge + glass (magenta on the left, cyan by the light) — a thin edge inside his outline, never a wash
    hard = poly(CAR_E, 0.6); edge = hard * np.clip(1 - blur(hard, 3.2), 0, 1) * 1.7 * (1 - ss(352, 386, Y))
    warmx = ss(900, 1060, X)[..., None]; rimc = np.array([1, 0.36, 0.88], np.float32) * (1 - warmx) + np.array([0.42, 0.9, 1], np.float32) * warmx
    S.add('rim', rimc * edge[..., None] + a * (hard * (1 - ss(340, 376, Y)))[..., None] * 0.55)
    # THE WET ROAD: its cyan + magenta reflections, cut in bands that run toward the viewer (v = how near, in even steps of time)
    wet = ss(346, 360, Y) * (1 - poly(CAR_E, 3)) * np.clip((sat - 0.05) * 3.4, 0, 1) * (1 - warm * 0.85) * ss(150, 420, X)
    wetl = np.clip(a * 1.35 + blur(a * wet[..., None], 5) * 0.8, 0, 1) * wet[..., None]
    v = np.log(np.clip(Y - 338, 8, None) / 14) / np.log((720 - 338) / 14) * 9
    left = 1 - ss(1186, 1200, X)
    for i, w in enumerate(bands(v, 10)):
        S.add(f'w{i}', wetl * (w * left)[..., None], 0.05)
    for i, w in enumerate(bands(np.clip(v, 0, 9) / 3, 4)):
        if i < 3: S.add(f'x{i}', wetl * (w * (1 - left))[..., None], 0.05)
    return S


# ------------------------------------------------------------------ SHAKEDOWN
CAR_S = [(736, 372), (742, 356), (748, 347), (760, 345), (800, 344), (860, 343), (896, 344), (916, 352), (936, 364), (944, 372), (968, 380), (992, 390), (1002, 402), (1009, 412), (1006, 436), (980, 440), (884, 441), (838, 436), (826, 440), (812, 432), (800, 424), (760, 410), (744, 400)]


def shakedown():
    a = art('shakedown'); S = Sheet('shakedown', 420); behind = 1 - poly(CAR_S, 1.6); lum = a @ np.array([0.3, 0.59, 0.11], np.float32)
    tex = np.clip(blur(lum, 1.2) * 3.4, 0, 1) ** 0.8                                         # (what there is to light: the smoke, the cop car, the wet road)
    bar = (966, 299)
    d = np.sqrt(((X - bar[0]) / 1.15) ** 2 + (Y - bar[1]) ** 2)
    fire = np.clip((a[..., 0] - 0.35) / 0.4, 0, 1) * np.clip((a[..., 0] - a[..., 2] - 0.15) / 0.3, 0, 1)
    fz = ss(1008, 1030, X) * (1 - ss(1212, 1238, X)) * ss(196, 214, Y) * (1 - ss(388, 402, Y))
    # THE POLICE LIGHTS: each side's lamps + bloom, its wash on the smoke, the cop car, the wet road
    for k, cx, side, col, hotc in (('cr', 954, -1, (1, 0.1, 0.16), (1, 0.75, 0.75)), ('cb', 986, 1, (0.12, 0.34, 1), (0.78, 0.88, 1))):
        lampz = gauss(cx, 298, 17, 7); lamps = np.clip((a.max(2) - 0.5) / 0.4, 0, 1) * lampz
        dc = np.sqrt(((X - cx) / 1.2) ** 2 + (Y - 298) ** 2)
        wash = tex * np.exp(-dc / 92) * (1 - 0.75 * np.clip(fire * fz * 2, 0, 1)) * (1 - 0.8 * ss(396, 404, Y))
        air = np.exp(-dc / 34) * 0.62 + np.exp(-dc / 80) * 0.16
        wet = ss(398, 410, Y) * (1 - ss(520, 596, Y)) * gauss(cx + 62 if side > 0 else cx - 176, 440, 40 if side > 0 else 34, 120) * np.clip(lum * 5.5, 0.12, 1) * 0.85
        S.add(k, (tint(lamps * 0.9 + gauss(cx, 298, 11, 5) * 0.55, hotc) + tint(blur(lamps, 4) * 0.8 + air + wash * 1.0, col) + tint(wet, col)) * behind[..., None], k=4)
    # THE FIRE: its own flames (drawn again rising, widening, thinning out) + four hearts that flicker on their own
    F = a * (fire * fz * behind)[..., None]; F = F + blur(F, 3) * 0.4
    S.add('fire', F)
    for i, (cx, cy, rx, ry) in enumerate([(1066, 326, 26, 34), (1108, 262, 26, 34), (1112, 322, 34, 28), (1156, 310, 26, 32)]):
        g = gauss(cx, cy, rx, ry); S.add(f'f{i}', (F * 0.95 + tint(blur(fire * fz, 9) * 0.35, (1, 0.45, 0.1))) * g[..., None])
    # its heat on the smoke above, the wreck's edge, the air
    df = np.sqrt((X - 1112) ** 2 + ((Y - 300) / 1.25) ** 2)
    S.add('heat', tint((tex * np.exp(-df / 96) * 0.75 + np.exp(-df / 52) * 0.22) * (1 - fire * fz * 0.7) * (1 - ss(392, 404, Y)) * behind, (1, 0.42, 0.12)), k=4)
    # its reflection on the wet road, in bands that shimmer
    rz = ss(396, 408, Y) * ss(994, 1024, X) * (1 - poly(CAR_S, 4)) * np.clip((a[..., 0] - a[..., 2] - 0.06) * 3.2, 0, 1) * (1 - ss(1212, 1246, X))
    refl = np.clip(a * 1.5 + blur(a * rz[..., None], 5) * 0.6, 0, 1) * rz[..., None]
    for i, w in enumerate(bands(np.clip((Y - 402) / 26, 0, 9), 10)):
        S.add(f'g{i}', refl * w[..., None])
    return S


# ------------------------------------------------------------------ GOLD RUSH
CAR_G = [(743, 416), (752, 408), (764, 402), (762, 389), (784, 386), (806, 389), (840, 381), (856, 377), (880, 364), (908, 352), (940, 346), (1000, 342.5), (1034, 343.5), (1056, 348), (1082, 357), (1104, 359), (1120, 356), (1142, 354.5), (1146, 361), (1134, 364), (1130, 372), (1144, 380), (1149, 394), (1146, 414), (1138, 420), (1130, 444), (1118, 448), (1104, 440), (1092, 446), (1010, 452), (990, 462), (966, 462), (944, 452), (900, 458), (820, 460), (756, 450), (744, 434)]
GEM = (1122, 312, 90, 84)


def gold_rush():
    a = art('gold-rush'); S = Sheet('goldrush', 560); behind = 1 - poly(CAR_G, 1.3); lum = a.max(2)
    gold = np.clip((a[..., 0] - a[..., 2] - 0.1) / 0.25, 0, 1) * np.clip((a[..., 0] - 0.35) / 0.35, 0, 1) * np.clip((a[..., 1] - a[..., 2] + 0.02) / 0.12, 0, 1)
    white = np.clip((lum - 0.75) / 0.2, 0, 1) * np.clip((a[..., 0] - a[..., 2] + 0.02) / 0.1, 0, 1)
    ge = np.sqrt(((X - GEM[0]) / GEM[2]) ** 2 + ((Y - GEM[1]) / GEM[3]) ** 2); gem = (1 - ss(0.94, 1.04, ge)) * behind
    # THE GEM: its facets (their edges + faces) in slanted slices — the glint that travels across it; + its burning heart
    fac = np.clip(lum - blur(lum, 7) * 0.7, 0, 1) * 2.4 + np.clip(lum - 0.35, 0, 1) * 0.8
    face = np.clip(tint(np.clip(fac, 0, 1), (1, 0.93, 0.7)) + a * 0.25, 0, 1) * gem[..., None]; face = np.clip(face + blur(face, 5) * 0.45 * gem[..., None], 0, 1)
    d = ((X - GEM[0]) * 0.86 + (Y - GEM[1]) * 0.5) / 92 * 4 + 4
    for i, w in enumerate(bands(np.clip(d, 0, 8), 9)): S.add(f'c{i}', face * w[..., None])
    core = (gauss(1072, 326, 40, 26) + gauss(1010, 326, 34, 18) * 0.8) * behind
    S.add('core', (a * gold[..., None] * 1.1 + tint(blur(gold, 6) * 0.4, (1, 0.72, 0.25))) * core[..., None])
    # THE FLASH: the burst's warm light on everything gold round it + the air — never the car
    df = np.sqrt((X - 1108) ** 2 + (Y - 316) ** 2)
    air = np.exp(-df / 58) * 0.62 + np.exp(-df / 130) * 0.26
    S.add('flash', (tint(air, (1, 0.74, 0.3)) + a * (gold * np.exp(-df / 190))[..., None] * 0.8) * (behind * (1 - ss(448, 470, Y)))[..., None], k=4)
    # THE GLITTER: the picture's own flying gold in four sets that twinkle on their own
    sky = behind * (1 - ss(452, 466, Y)) * (1 - gem) * np.clip(gold + white, 0, 1) * ss(790, 830, X)
    rnd = blur(np.random.default_rng(77).standard_normal((H, W, 4)).astype(np.float32), 4.5); rnd = np.exp(rnd / rnd.std() * 5); rnd /= rnd.sum(2, keepdims=True)   # (four soft-edged sets, adding up to one)
    spk = np.clip(a * 1.2 + blur(a * sky[..., None], 1.6) * 0.8, 0, 1) * np.clip(sky * 1.2, 0, 1)[..., None]
    for i in range(4): S.add(f't{i}', spk * rnd[..., i:i + 1], 0.05)
    # THE WET ROAD's gold: the whole of it (the burst) + four sets that shimmer
    rz = ss(462, 476, Y) * np.clip(gold + white * 0.8, 0, 1) * ss(740, 800, X)
    rl = np.clip(a * 1.35 + blur(a * rz[..., None], 4) * 0.9, 0, 1) * np.clip(blur(rz, 1.5) * 1.3, 0, 1)[..., None]
    S.add('road', np.clip(rl + tint(blur(rz, 14) * 0.5 * ss(462, 486, Y), (1, 0.66, 0.2)), 0, 1), 0.03)
    for i in range(3): S.add(f'q{i}', rl * (rnd[..., i:i + 1] + (rnd[..., 3:4] if i == 2 else 0)), 0.05)
    return S


CARDS = [('card-goldrush', gold_rush), ('card-shakedown', shakedown), ('card-endofline', end_of_line)]
A_, Z_ = '// (GENERATED: python -P -E scripts/build-sideways-lights.py — THE LIGHT PLATES)', '// (/GENERATED)'
if __name__ == '__main__':
    prev = sys.argv[1] if len(sys.argv) > 1 else None
    rows = []
    for cid, make in CARDS:
        S = make(); im = S.pack()
        if prev: bg = Image.new('RGBA', im.size, (0, 0, 0, 255)); bg.alpha_composite(im); bg.save(os.path.join(prev, f'sheet-{S.name}.png'))
        parts = ', '.join(f"{k}: [{', '.join(map(str, S.at[k]))}]" for k, *_ in S.parts)
        rows.append(f"  '{cid}': {{ file: 'sw-{S.name}-light', size: [{S.width}, {S.h}], parts: {{ {parts} }} }},")
    block = '\n'.join([A_, 'export const SW_LIGHTS = Object.freeze({', *rows, '});', Z_])
    src = io.open(SPECS, encoding='utf8', newline='').read()
    i, j = src.find(A_), src.find(Z_)
    src = src[:i] + block + src[j + len(Z_):] if i >= 0 else src.rstrip('\n') + '\n' + block + '\n'
    io.open(SPECS, 'w', encoding='utf8', newline='').write(src)
