# GLOW WORDS — THE PAD MACHINE: THE PACK (the owner, Dec 21 — docs/glow.md "THE PAD MACHINE"; docs/games/plan.md "GLOW WORDS — THE PAD
# MACHINE"). Offline, never on the site. Grok's paintings (Downloads\grok\glowwords\machine\ — 720 x 1561, Grok's native size; RAW ART OFF GIT):
#   night.png · day.png (the machine, every live window painted EMPTY) + layout.json (Grok's boxes) — the stills = the pass/fail spec
# THE STEPS (python pack.py <step>):
#   clean     the day painting's left + right edge strips (x 0–6 / 713–720 native — a pale sliver + a black slab beside the machine) filled
#             with the studio's own colours (a soft shadow, no seam) → Downloads\NEON\glow-pad\src\day.png (the night copied as it is)
#   (upscale) scripts/glow-pack/upscale.py — Real-ESRGAN 4x, ultrasharp-4x AND remacri-4x, on the CPU → UPS\<look>-<model>.png (2880 x 6244)
#   compare   the two models side by side at 3x phone size (crops: the bezels, the stripes, the grille, the pad edges) → MODEL below
#   trace     THE TRACE on the native pixels → trace.json (the windows' inner glass, the title plate's face, the 22 meter cells, the strip)
#   overlay   the trace drawn on the shipped picture (by eye)
#   pack      THE RE-LAY (below) on the 4x picture → LANCZOS to the shipped 1290 x 2796 (= a 430 x 932 pt phone at 3x) → assets/glow/:
#               pad-<look>.webp (q 82, THE HIGH TIER) · pad-<look>-2x.webp (860 x 1864, q 80, THE LOW TIER) · pad-<look>-blur.webp (a
#               desktop's sides) + js/games/glow/art.js (GENERATED — the trace in picture px + the files' bytes = THE BUDGET)
# THE RE-LAY (THE PAD RULE — the owner, hard: no pad smaller, no gap narrower than today's tiles at ANY phone size): the painted pads are
# 148 native px with ~10 px gaps (a gap of 5.4 pt at 390 — today's is 8.63). The machine keeps its place; inside the pad well a piecewise-
# linear warp (x across the well's rows, y down its height) re-spaces the grid: each pad 148 → PAD (145.5 — today's 86.88 pt at 430 wide,
# the widest phone), each gap ~10 → GAP (16.5 — today's 9.63 pt at 430), the gap's centre line kept 1 px (night's printed grid line), the
# well's floor 4–6 px wider into the faceplate around it. The pads land on an exact grid (PADS below) — the fit + the letters read it.
import sys, os, json, math
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
GROK = os.path.expanduser('~/Downloads/grok/glowwords/machine')
WORK = os.path.expanduser('~/Downloads/NEON/glow-pad')
SRC = os.path.join(WORK, 'src')
UPS = os.path.join(WORK, 'upscale')
MODEL = os.environ.get('GL_MODEL', 'ultrasharp-4x')          # (the compare's winner — the pass log names it, with crops)
OUT = os.path.join(ROOT, 'assets', 'glow')
ART = os.path.join(ROOT, 'js', 'games', 'glow', 'art.js')
TRACE = os.path.join(HERE, 'trace.json')
LOOKS = ['night', 'day']
NW, NH = 720, 1561
PW, PH = 1290, 2796
K = PW / NW                                                   # native px → picture px (1.7917)

# ---- THE RE-LAY's numbers (native px)
PAD, GAP = 145.5, 16.5
FLOOR_X = (36.0, 682.0)                                       # the well's floor after the re-lay (was 40 → 678)
FLOOR_Y = (620.0, 1266.0)                                     # (was 626 / 625 → 1260 / 1261)
GRID = 4 * PAD + 3 * GAP
X0 = (FLOOR_X[0] + FLOOR_X[1]) / 2 - GRID / 2                 # the first pad's left (43.25)
Y0 = (FLOOR_Y[0] + FLOOR_Y[1]) / 2 - GRID / 2                 # the first pad's top (627.25)
BAND = (614, 1272)                                            # the rows the warp touches (faceplate rows at both ends — even along x)
# measured on each painting (the dark gap's middle between two pads, the floor's edges, the outer pads' visible edges)
SRCK = {
    'night': {'fx': (40, 678), 'px': (48, 671), 'gx': (200.5, 358.5, 517.5), 'fy': (626, 1260), 'py': (636, 1251), 'gy': (788, 944, 1100)},
    'day':   {'fx': (40, 678), 'px': (47, 671), 'gx': (200.0, 358.0, 518.0), 'fy': (625, 1261), 'py': (634, 1252), 'gy': (787, 943.5, 1100.5)},
}
FIX_X = (33, 685)                                             # the faceplate's outer edges (the seam) — never move
FIX_Y = BAND

def knots(look, axis):
    """(source, dest) knot lists along one axis — piecewise linear between them"""
    s = SRCK[look]
    f, p, g = (s['fx'], s['px'], s['gx']) if axis == 'x' else (s['fy'], s['py'], s['gy'])
    F, Z, fix = (FLOOR_X, X0, FIX_X) if axis == 'x' else (FLOOR_Y, Y0, FIX_Y)
    src = [0, fix[0], f[0], p[0]]
    dst = [0, fix[0], F[0], Z]
    for i, c in enumerate(g):
        c2 = Z + (i + 1) * PAD + i * GAP + GAP / 2
        src += [c - 5, c - 0.5, c + 0.5, c + 5]
        dst += [c2 - GAP / 2, c2 - 0.5, c2 + 0.5, c2 + GAP / 2]
    src += [p[1], f[1], fix[1], NW if axis == 'x' else NH]
    dst += [Z + GRID, F[1], fix[1], NW if axis == 'x' else NH]
    assert all(b > a for a, b in zip(src, src[1:])) and all(b > a for a, b in zip(dst, dst[1:])), (look, axis, src, dst)
    return src, dst

def remap(a, src, dst, scale, axis, lo, hi):
    """resample the image's rows lo..hi (axis 'x': each row's columns · 'y': the rows themselves) through the knots (native px × scale)"""
    n = a.shape[1] if axis == 'x' else a.shape[0]
    centres = (np.arange(n) + 0.5) / scale                      # dest pixel centres in native px
    s = np.interp(centres, dst, src) * scale - 0.5              # → source pixel coordinates
    s = np.clip(s, 0, n - 1.001)
    i0 = np.floor(s).astype(int); t = (s - i0)
    if axis == 'x':
        band = a[lo:hi]
        a[lo:hi] = band[:, i0] * (1 - t)[None, :, None] + band[:, i0 + 1] * t[None, :, None]
    else:
        r0, r1 = int(lo), int(hi)
        rows = np.arange(r0, r1)
        sr = s[r0:r1]; j0 = np.floor(sr).astype(int); tt = (sr - j0)[:, None, None]
        a[r0:r1] = a[j0] * (1 - tt) + a[j0 + 1] * tt
    return a

def relay(im, look, scale):
    """THE RE-LAY on a picture at `scale` × native (1 = the native, 4 = the upscale)"""
    a = np.asarray(im.convert('RGB')).astype(np.float32).copy()
    lo, hi = int(BAND[0] * scale), int(BAND[1] * scale)
    sx, dx = knots(look, 'x')
    a = remap(a, sx, dx, scale, 'x', lo, hi)
    sy, dy = knots(look, 'y')
    src_rows = a.copy()
    a = remap(src_rows, sy, dy, scale, 'y', lo, hi)
    return Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8))

def pads():
    """the 16 pads after the re-lay (native px): [x0, y0, x1, y1], row by row — the same on both looks"""
    return [[X0 + c * (PAD + GAP), Y0 + r * (PAD + GAP), X0 + c * (PAD + GAP) + PAD, Y0 + r * (PAD + GAP) + PAD] for r in range(4) for c in range(4)]

def clean():
    os.makedirs(SRC, exist_ok=True)
    Image.open(os.path.join(GROK, 'night.png')).convert('RGB').save(os.path.join(SRC, 'night.png'))
    a = np.asarray(Image.open(os.path.join(GROK, 'day.png')).convert('RGB')).astype(float)
    Y0_, Y1_ = 192, 1474
    for xs in (range(0, 7), range(713, 720)):
        for x in xs:
            top, bot = a[Y0_ - 4:Y0_, x].mean(0), a[Y1_:Y1_ + 4, x].mean(0)
            for y in range(Y0_, Y1_):
                t = (y - Y0_) / (Y1_ - Y0_)
                k = 1 - 0.22 * min(1, (y - Y0_) / 50, (Y1_ - y) / 30)      # (a soft shadow beside the machine, easing in + out)
                a[y, x] = (top * (1 - t) + bot * t) * k
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(SRC, 'day.png'))
    print('clean: src/night.png (as painted) + src/day.png (the edge strips filled)')

# ---- THE TRACE (native px, on the paintings as cleaned — the windows sit outside the re-lay's band)
def lum(look):
    return np.asarray(Image.open(os.path.join(SRC, look + '.png')).convert('L')).astype(float)

def edge(prof, thr_k=0.7, keep=2):
    """a profile from OUTSIDE (index 0) inward: the bezel's level = the brightest of the outer half; the edge = scanning outward from the
    glass, the first place the profile climbs to thr_k × that level (for `keep` px)"""
    pr = np.convolve(prof, np.ones(3) / 3, mode='same')
    n = len(pr)
    thr = thr_k * float(pr[1:max(4, n // 2)].max())
    for i in range(n - 2, 0, -1):
        if all(pr[i - j] >= thr for j in range(keep)):
            a, b = pr[i + 1], pr[i]
            return i + 1 - (thr - a) / (b - a) if b != a else float(i + 1)
    return float(n // 2)

def glass(a, box, w=14, inv=False):
    """a window's inner glass inside Grok's box (x, y, w, h): each edge from the profile averaged over the middle 60 % of its side"""
    x, y, bw, bh = box
    x0, y0, x1, y1 = x, y, x + bw, y + bh
    A = 255 - a if inv else a
    ya, yb = int(y0 + bh * 0.2), int(y0 + bh * 0.8)
    xa, xb = int(x0 + bw * 0.2), int(x0 + bw * 0.8)
    L = x0 - w + edge(A[ya:yb, x0 - w:x0 + w].mean(axis=0))
    R = x1 + w - edge(A[ya:yb, x1 - w:x1 + w].mean(axis=0)[::-1])
    T = y0 - w + edge(A[y0 - w:y0 + w, xa:xb].mean(axis=1))
    B = y1 + w - edge(A[y1 - w:y1 + w, xa:xb].mean(axis=1)[::-1])
    return [L, T, R, B]

METER_X = [67, 92, 119, 145, 172, 199, 225, 252, 278, 305, 332, 358, 385, 411, 438, 464, 491, 518, 544, 572, 598, 624, 651]
METER_Y = (559, 600)

# THE TRACE — each window's INNER GLASS read off the native pixels (`python pack.py profiles` prints the profiles these come from: outside
# in, the bright bezel → its dark inner shadow → the glass; the edge = the first glass pixel). [x0, y0, x1, y1], native px, per look.
TRACED = {
    'night': {'lcd': [67, 369, 422, 514], 'score': [446.5, 369, 648, 514], 'plate': [71, 241, 647, 315], 'strip': [56, 1282, 662, 1349]},
    'day':   {'lcd': [68, 364, 424, 512], 'score': [446.5, 366, 648, 511], 'plate': [70, 237, 644, 310], 'strip': [54, 1282, 664, 1353]},
}
# the 22 LED cells: Grok's 23 boundaries (each = a separator's left — checked on both paintings: the cells' faces start 3–4 px after one, a
# bevel highlight first, and stop at the next), the faces' rows 560–599
METER_Y = (560.5, 598.5)

def cells():
    xs = METER_X
    return [[(68.5 if i == 0 else xs[i] + 3.5), xs[i + 1] - 0.5] for i in range(22)]

def profiles():
    for look in LOOKS:
        a = lum(look)
        for nm, (rows, cols, axis) in {'lcd-L': ((420, 470), (56, 84), 'x'), 'lcd-R': ((420, 470), (416, 450), 'x'), 'win-T': ((352, 380), (150, 300), 'y'),
                                      'win-B': ((504, 530), (150, 300), 'y'), 'score-T': ((352, 376), (500, 600), 'y'), 'score-B': ((500, 524), (500, 600), 'y'),
                                      'plate-T': ((224, 250), (250, 450), 'y'), 'plate-B': ((300, 350), (250, 450), 'y'), 'plate-L': ((260, 290), (60, 90), 'x'),
                                      'plate-R': ((260, 290), (632, 660), 'x'), 'strip-T': ((1266, 1292), (200, 500), 'y'), 'strip-B': ((1340, 1366), (200, 500), 'y'),
                                      'strip-L': ((1300, 1330), (42, 70), 'x'), 'strip-R': ((1300, 1330), (650, 678), 'x'), 'meter-x': ((568, 592), (55, 665), 'x'),
                                      'meter-y': ((540, 620), (120, 600), 'y')}.items():
            p = a[rows[0]:rows[1]].mean(0) if axis == 'x' else a[:, cols[0]:cols[1]].mean(1)
            rng = cols if axis == 'x' else rows
            print(look, nm, ' '.join(f'{i}:{int(p[i])}' for i in range(*rng)))

def trace():
    L = json.load(open(os.path.join(GROK, 'layout.json'), encoding='utf-8'))
    T = {}
    for look in LOOKS:
        t = dict(TRACED[look])
        t['meterX'] = METER_X; t['meterY'] = list(METER_Y); t['cells'] = cells()
        g = L[look]['machine']; t['machine'] = [g['x'], g['y'], g['w'], g['h']]
        T[look] = t
    json.dump(T, open(TRACE, 'w', encoding='utf-8', newline='\n'), indent=1)
    print('trace.json written (the measured glass + the meter cells)')
    return T

def pic_of(look, scale_to=(PW, PH)):
    up = os.path.join(UPS, f'{look}-{MODEL}.png')
    if not os.path.exists(up):
        raise SystemExit(f'no upscale at {up} — run upscale.py first')
    im = Image.open(up).convert('RGB')
    assert im.size == (NW * 4, NH * 4), (up, im.size)
    im = relay(im, look, 4)
    return im.resize(scale_to, Image.LANCZOS)

def P(v): return v * K

def overlay(out):
    T = json.load(open(TRACE, encoding='utf-8'))
    os.makedirs(out, exist_ok=True)
    for look in LOOKS:
        im = pic_of(look)
        d = ImageDraw.Draw(im)
        t = T[look]
        R = lambda b, c, w=2: d.rectangle([P(b[0]), P(b[1]), P(b[2]), P(b[3])], outline=c, width=w)
        for k, c in (('lcd', (0, 255, 255)), ('score', (255, 0, 255)), ('strip', (0, 255, 255)), ('plate', (255, 255, 0))): R(t[k], c)
        for b in pads(): R(b, (255, 60, 60))
        for x0, x1 in t['cells']: d.rectangle([P(x0), P(t['meterY'][0]), P(x1), P(t['meterY'][1])], outline=(0, 255, 0), width=1)
        im.save(os.path.join(out, f'overlay-{look}.png'))
        for nm, b in [('lcd', t['lcd']), ('score', t['score']), ('plate', t['plate']), ('strip', t['strip']), ('meter', [60, 545, 300, 612]), ('pads', [30, 610, 380, 960])]:
            x0, y0, x1, y1 = [P(v) for v in b]
            c = im.crop((int(x0 - 24), int(y0 - 24), int(x1 + 24), int(y1 + 24)))
            c.save(os.path.join(out, f'overlay-{look}-{nm}.png'))
        print('overlay', look)

def compare(out):
    """the two models side by side at 3x phone size (1 picture px = 1 device px on a 430-pt phone at 3x), each crop x2 (nearest) — for the
    pick: the bezels, the stripes, the grille, the pad edges (left = a plain LANCZOS stretch, for reference only)"""
    os.makedirs(out, exist_ok=True)
    crops = {'bezel-plate': (0, 330, 420, 640), 'stripes': (60, 540, 560, 640), 'grille': (380, 2400, 900, 2620), 'pad-edges': (40, 1080, 460, 1500),
             'meter': (60, 960, 560, 1110), 'corner-top-left': (0, 330, 260, 560)}
    for look in LOOKS:
        ims = {m: Image.open(os.path.join(UPS, f'{look}-{m}.png')).convert('RGB').resize((PW, PH), Image.LANCZOS) for m in ('ultrasharp-4x', 'remacri-4x')}
        lz = Image.open(os.path.join(SRC, look + '.png')).convert('RGB').resize((PW, PH), Image.LANCZOS)
        for nm, box in crops.items():
            parts = [lz.crop(box)] + [ims[m].crop(box) for m in ('ultrasharp-4x', 'remacri-4x')]
            w, h = parts[0].size
            sheet = Image.new('RGB', (w * 2 * 3 + 20, h * 2), (255, 255, 255))
            for i, p in enumerate(parts): sheet.paste(p.resize((w * 2, h * 2), Image.NEAREST), (i * (w * 2 + 10), 0))
            sheet.save(os.path.join(out, f'compare-{look}-{nm}.png'))
    print('compare: left = a plain LANCZOS stretch (reference) · middle = 4x-UltraSharp · right = 4x-Remacri →', out)

def pack():
    T = json.load(open(TRACE, encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    files = {}
    for look in LOOKS:
        im = pic_of(look)
        im.save(os.path.join(OUT, f'pad-{look}.webp'), 'WEBP', quality=82, method=6)
        im.resize((860, 1864), Image.LANCZOS).save(os.path.join(OUT, f'pad-{look}-2x.webp'), 'WEBP', quality=80, method=6)
        b = im.resize((72, 156), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
        ImageEnhance.Brightness(b).enhance(0.45).save(os.path.join(OUT, f'pad-{look}-blur.webp'), 'WEBP', quality=70, method=6)
    for f in sorted(os.listdir(OUT)):
        if f.startswith('pad-'): files[f] = os.path.getsize(os.path.join(OUT, f))
    J = lambda v: json.dumps(v, separators=(',', ':'))
    r1 = lambda v: round(v * K, 1)
    pics = {}
    for look in LOOKS:
        t = T[look]
        pics[look] = {
            'lcd': [r1(v) for v in t['lcd']], 'score': [r1(v) for v in t['score']], 'strip': [r1(v) for v in t['strip']], 'plate': [r1(v) for v in t['plate']],
            'cells': [[r1(a), r1(b)] for a, b in t['cells']], 'meterY': [r1(v) for v in t['meterY']],
            'machine': [r1(t['machine'][0]), r1(t['machine'][1]), r1(t['machine'][0] + t['machine'][2]), r1(t['machine'][1] + t['machine'][3])],
        }
    lines = [
        '// GLOW WORDS — THE PAD MACHINE: THE PICTURES. GENERATED by scripts/glow-pack/pack.py — never edit by hand (docs/glow.md "THE PAD MACHINE").',
        f'// Grok\'s painted 80s sampler (night / day), upscaled by Real-ESRGAN {MODEL} (ncnn, CPU), its pad grid RE-LAID (THE PAD RULE — pack.py),',
        '// 1290 x 2796 px = a 430 x 932 pt phone at 3x (`src`), its LOW TIER 860 x 1864 (`src2`), a tiny pre-blurred copy (`blur` — a desktop\'s sides).',
        '// THE TRACE in the picture\'s own px (/ 3 = pt at 430): lcd · score · strip = each window\'s inner glass · plate = the title plate\'s face ·',
        '// cells = the 22 painted LED cell faces [x0, x1], meterY = their top + foot · PADS = the 16 pads after the re-lay (both looks) ·',
        '// FILES = every file\'s bytes (THE BUDGET — tests/glow-pad.test.mjs).',
        "const u = f => new URL(`../../../assets/glow/${f}`, import.meta.url).href;",
        'export const PIC_W = 1290, PIC_H = 2796, PX_PT = 3;',
        f'export const UPSCALE = "Real-ESRGAN {MODEL} (ncnn, CPU)";',
        f'export const PAD = {round(PAD * K, 3)}, GAP = {round(GAP * K, 3)};',
        f'export const PADS = Object.freeze({J([[round(v * K, 2) for v in b] for b in pads()])});',
        f'export const WELL = Object.freeze({J([round(FLOOR_X[0] * K, 1), round(FLOOR_Y[0] * K, 1), round(FLOOR_X[1] * K, 1), round(FLOOR_Y[1] * K, 1)])});',
        'export const PICS = Object.freeze({',
    ]
    for look in LOOKS:
        lines.append(f"  {look}: Object.freeze({{ ...{J(pics[look])}, src: u('pad-{look}.webp'), src2: u('pad-{look}-2x.webp'), blur: u('pad-{look}-blur.webp') }}),")
    lines += ['});', 'export const FILES = Object.freeze({'] + [f"  '{k}': {v}," for k, v in files.items()] + ['});', '']
    open(ART, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
    print('pack:', files, 'total', sum(files.values()))

if __name__ == '__main__':
    step = sys.argv[1] if len(sys.argv) > 1 else 'pack'
    if step == 'clean': clean()
    elif step == 'trace': trace()
    elif step == 'profiles': profiles()
    elif step == 'overlay': overlay(sys.argv[2] if len(sys.argv) > 2 else os.path.join(WORK, 'overlay'))
    elif step == 'compare': compare(sys.argv[2] if len(sys.argv) > 2 else os.path.join(WORK, 'upscale-compare'))
    elif step == 'relay-native':
        for look in LOOKS: relay(Image.open(os.path.join(SRC, look + '.png')), look, 1).save(os.path.join(WORK, f'relay-native-{look}.png'))
    elif step == 'pack': pack()
    else: raise SystemExit('steps: clean · trace · overlay · compare · relay-native · pack')
