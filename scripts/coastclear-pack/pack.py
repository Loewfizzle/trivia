# COAST CLEAR — THE RADAR: THE PACK (the owner, Dec 20 — docs/coastclear.md "THE RADAR"; docs/games/plan.md "COAST CLEAR — THE RADAR").
# Offline, never on the site. Grok's paintings (Downloads\grok\coastclear\radar\ — 720 x 1561, Grok's native size; RAW ART OFF GIT):
#   night.png · day.png (the console, nothing drawn on it) · night-lit.png · day-lit.png (the same with the three warning lamps lit — they
#   differ ONLY inside layout.json's three litSwapBox rectangles: checked here)
# THE UPSCALE (never a plain stretch): Real-ESRGAN 4x with 4x-UltraSharp AND 4x-Remacri (upscayl's ncnn model files) → UPS\<pic>-<model>.png
# (2880 x 6244). Run on the CPU through ncnn's Python package, tiled 160 px + 12 px overlap (the Beelink's Radeon 780M refuses the Vulkan
# builds' memory — realesrgan-ncnn-vulkan 20220424 + upscayl-bin 20251207 both stop at vkAllocateMemory; the pass log, Dec 21),
# the cleaner model picked by `python pack.py compare <out>` (crops at 3x phone size: the console's edges, the name plate's lettering, the
# bezels) → MODEL below; then LANCZOS down to the shipped 1290 x 2796 (= a 430 x 932 pt phone at 3x) → assets/coastclear/:
#   <look>.webp       the full picture, WebP q 82 (THE HIGH TIER)          <look>-2x.webp   860 x 1864, q 80 (THE LOW TIER)
#   <look>-blur.webp  72 x 156, pre-blurred + darkened (a desktop's / an iPad's sides — the same picture, scaled to cover)
#   <look>-lamps.webp the three LIT lamps (the -lit painting's three swap boxes, side by side — one sprite, the view crops it)
# + js/games/coastclear/art.js (GENERATED — never edit by hand): THE TRACE + the files' bytes (THE BUDGET).
#
# THE TRACE (`python pack.py trace`, then `overlay <dir>` to check by eye): measured on Grok's NATIVE pixels (the truth — an upscale only
# sharpens them), stored in the shipped picture's px (x 1290 / 720). Night + day differ (the screen face is the same on all four):
#   face      the screen face (layout.json — verified: the CRT glass is the dark rectangle inside the bezel)
#   led, ctr  the LED window (the time) + the counter window (the beacons): each window's dark glass, traced by rays from its centre
#   lamps     the three lamp domes (layout.json's bodies) + the swap boxes (the lit sprite's place)
#   wells     each button well's INNER OPENING — its actual outline, the bevel included (NOT a rectangle: the night panel is painted in
#             perspective): 360 rays from its centre, each walking OUT of the hole to where the surface metal starts (pack.py#outline) →
#             an SVG path (the glass is drawn in it, flush)
#   led, ctr  (rectangles — pack.py#rrect: each edge from the profile averaged along that side, scanned out of the window)
#   top       the name plate's glass top (what the fit keeps under the status bar)   bot  the wells' lip foot (+ the panel under it)
import sys, os, json, math
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.environ.get('CC_SRC', os.path.expanduser('~/Downloads/grok/coastclear/radar'))
UPS = os.environ.get('CC_UPS', os.path.expanduser('~/Downloads/NEON/coastclear-radar/upscale'))
MODEL = os.environ.get('CC_MODEL', 'ultrasharp-4x')          # (the compare's winner — `compare` says which, with crops)
OUT = os.path.join(ROOT, 'assets', 'coastclear')
ART = os.path.join(ROOT, 'js', 'games', 'coastclear', 'art.js')
TRACE = os.path.join(HERE, 'trace.json')
LOOKS = ['night', 'day']
NW, NH = 720, 1561
PW, PH = 1290, 2796
K = PW / NW                                                   # native px → picture px (1.7917; the height 2796 / 1561 = 1.7912 — 0.03 %)

def lum(path):
    return np.asarray(Image.open(path).convert('L')).astype(float)

def edge(prof, thr_k=0.7, keep=2):
    """a 1-D profile from OUTSIDE (index 0) inward: the lip's level = the brightest point of the outer half; the edge = scanning OUTWARD from
    the hole, the first place the profile climbs to thr_k x that level (for `keep` px) — the hole's bevel + a lip's dark groove stay inside"""
    pr = np.convolve(prof, np.ones(3) / 3, mode='same')
    n = len(pr)
    thr = thr_k * float(pr[1:max(4, n // 2)].max())
    for i in range(n - 2, 0, -1):
        if all(pr[i - j] >= thr for j in range(keep)):
            a, b = pr[i + 1], pr[i]          # (sub-pixel: the crossing between i + 1 (dark) and i (lip))
            return i + 1 - (thr - a) / (b - a) if b != a else float(i + 1)
    return float(n // 2)

def rrect(a, box, w=24):
    """the dark opening inside `box` (x0, y0, x1, y1 — native, Grok's layout): a ROUNDED RECTANGLE — each straight edge from the profile
    averaged over the middle 60 % of its side, each corner's radius from its 45-deg diagonal (r = d / (sqrt 2 - 1))"""
    x0, y0, x1, y1 = box
    ya, yb = int(y0 + (y1 - y0) * 0.2), int(y0 + (y1 - y0) * 0.8)
    xa, xb = int(x0 + (x1 - x0) * 0.2), int(x0 + (x1 - x0) * 0.8)
    L = x0 - w + edge(a[ya:yb, x0 - w:x0 + w].mean(axis=0))
    R = x1 + w - edge(a[ya:yb, x1 - w:x1 + w].mean(axis=0)[::-1])
    T = y0 - w + edge(a[y0 - w:y0 + w, xa:xb].mean(axis=1))
    B = y1 + w - edge(a[y1 - w:y1 + w, xa:xb].mean(axis=1)[::-1])
    def diag(cx, cy, sx, sy):
        # from 14 px outside the corner, inward along the diagonal (sx, sy = the inward direction), 3 parallel rays averaged
        n = 40; out = []
        for k in range(n):
            vals = []
            for o in (-1, 0, 1):
                x = cx - sx * 10 + sx * k + o * sx; y = cy - sy * 10 + sy * k - o * sy
                xi, yi = int(round(x)), int(round(y))
                vals.append(a[yi, xi])
            out.append(np.mean(vals))
        d = edge(np.array(out)) - 10          # (in diagonal steps of sqrt 2 px from the corner point)
        return max(0.0, d * math.sqrt(2) / (math.sqrt(2) - 1) / math.sqrt(2))
    rad = [diag(L, T, 1, 1), diag(R, T, -1, 1), diag(R, B, -1, -1), diag(L, B, 1, -1)]
    return (L, T, R, B), rad

def outline(a, box, n=360, band=(6, 34)):
    """a button well's INNER OPENING (its actual outline — the night panel is painted in perspective: the wells are a touch wider at the
    foot): a ray from the box's centre every 1 deg; each one walks OUTWARD from the hole and stops where the surface metal starts (the first
    2 px at >= 70 % of the metal's own level, read just past Grok's box on that ray) — the bevel + a lip's dark groove stay inside. Then a
    9-ray median + a 3-ray mean (a speck never bites it) → a polygon in native px"""
    x0, y0, x1, y1 = box
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    def at(x, y):
        xi, yi = int(round(x)), int(round(y))
        return float(a[yi - 1:yi + 2, xi - 1:xi + 2].mean())
    ds = []
    for k in range(n):
        t = 2 * math.pi * k / n
        dx, dy = math.cos(t), math.sin(t)
        tx = ((x1 if dx > 0 else x0) - cx) / dx if abs(dx) > 1e-9 else 1e9
        ty = ((y1 if dy > 0 else y0) - cy) / dy if abs(dy) > 1e-9 else 1e9
        db = min(tx, ty)
        metal = float(np.percentile([at(cx + dx * (db + d), cy + dy * (db + d)) for d in np.arange(band[0], band[1], 0.5)], 85))
        thr = 0.7 * metal
        d, hit = db * 0.6, None
        while d < db + band[1]:
            if at(cx + dx * d, cy + dy * d) >= thr and at(cx + dx * (d + 1), cy + dy * (d + 1)) >= thr: hit = d; break
            d += 0.25
        ds.append(hit if hit is not None else db)
    m = [float(np.median([ds[(i + j) % n] for j in range(-7, 8)])) for i in range(n)]
    m = [(m[(i - 1) % n] + m[i] + m[(i + 1) % n]) / 3 for i in range(n)]
    return [(cx + math.cos(2 * math.pi * i / n) * m[i], cy + math.sin(2 * math.pi * i / n) * m[i]) for i in range(n)]

def fit_quad(poly):
    """the traced points → a ROUNDED QUADRILATERAL (the wells are straight-sided — the night's two sides lean, painted in perspective): each
    side a least-squares line through its middle 70 % (points over 1.5 px off dropped, twice), each corner a fillet whose radius comes
    from how far the traced points stand off the two lines' meeting point (r = d / (sqrt 2 - 1)). → (corners, radii, path points)"""
    P_ = np.array(poly)
    xs, ys = P_[:, 0], P_[:, 1]
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    w, h = x1 - x0, y1 - y0
    def line(sel, vertical):
        q = P_[sel]
        u, v = (q[:, 1], q[:, 0]) if vertical else (q[:, 0], q[:, 1])
        keep = np.ones(len(u), bool)
        for _ in range(2):
            k, c = np.polyfit(u[keep], v[keep], 1)
            keep = np.abs(v - (k * u + c)) < 1.5
        return k, c                                  # vertical: x = k y + c · horizontal: y = k x + c
    mid_x = (xs > x0 + 0.15 * w) & (xs < x1 - 0.15 * w)
    mid_y = (ys > y0 + 0.15 * h) & (ys < y1 - 0.15 * h)
    T_ = line(mid_x & (ys < (y0 + y1) / 2), False); B_ = line(mid_x & (ys > (y0 + y1) / 2), False)
    L_ = line(mid_y & (xs < (x0 + x1) / 2), True);  R_ = line(mid_y & (xs > (x0 + x1) / 2), True)
    def meet(hz, vt):                                # y = a x + b  ×  x = c y + d
        a, b = hz; c, d = vt
        y = (a * d + b) / (1 - a * c); return (c * y + d, y)
    C = [meet(T_, L_), meet(T_, R_), meet(B_, R_), meet(B_, L_)]   # top-left, top-right, bottom-right, bottom-left
    # a side that leans under 6 native px is a straight-up wall the trace read a touch off (the day's wells are true rectangles): set it
    # vertical — shortened at a Safari height, a stray lean would show as a wedge (the fresh-eyes review, Dec 21); the night panel's outer
    # walls (~17 px — its perspective) keep their lean
    for top, bot in ((0, 3), (1, 2)):
        if abs(C[top][0] - C[bot][0]) < 6:
            x = (C[top][0] + C[bot][0]) / 2; C[top] = (x, C[top][1]); C[bot] = (x, C[bot][1])
    cx, cy = xs.mean(), ys.mean()
    radii = []
    for (qx, qy) in C:
        # the traced point nearest the corner along the corner → centre direction: its stand-off from the corner
        vx, vy = cx - qx, cy - qy; n_ = math.hypot(vx, vy); vx, vy = vx / n_, vy / n_
        dots = (P_[:, 0] - qx) * vx + (P_[:, 1] - qy) * vy
        perp = np.abs((P_[:, 0] - qx) * vy - (P_[:, 1] - qy) * vx)
        near = (perp < 2.5) & (dots > 0)
        d = float(np.min(dots[near])) if near.any() else 0.0
        radii.append(max(0.0, d / (math.sqrt(2) - 1)))
    return C, radii

def quad_path(C, radii, ox, oy, k):
    """an SVG path (picture px, from (ox, oy)): straight sides, each corner a quadratic fillet (its control point = the corner)"""
    def toward(a, b, r):
        dx, dy = b[0] - a[0], b[1] - a[1]; n_ = math.hypot(dx, dy); return (a[0] + dx / n_ * r, a[1] + dy / n_ * r)
    f = lambda q: f'{round(q[0] * k - ox, 1)} {round(q[1] * k - oy, 1)}'
    out = []
    for i in range(4):
        c, prv, nxt, r = C[i], C[(i - 1) % 4], C[(i + 1) % 4], radii[i]
        a, b = toward(c, prv, r), toward(c, nxt, r)
        out.append(('M' if i == 0 else 'L') + f(a) + ' Q' + f(c) + ' ' + f(b))
    return ' '.join(out) + ' Z'

def trace():
    L = json.load(open(os.path.join(SRC, 'layout.json'), encoding='utf-8'))
    T = {}
    for look in LOOKS:
        g = L[look]
        a = lum(os.path.join(SRC, look + '.png'))
        # the -lit painting differs only inside the swap boxes (Grok's notes — checked)
        lit = np.asarray(Image.open(os.path.join(SRC, look + '-lit.png')).convert('RGB')).astype(int)
        base = np.asarray(Image.open(os.path.join(SRC, look + '.png')).convert('RGB')).astype(int)
        diff = np.abs(lit - base).sum(axis=2) > 0
        for lp in g['lamps']:
            b = lp['litSwapBox']; diff[b['y0']:b['y1'], b['x0']:b['x1']] = False
        assert not diff.any(), (look, 'the lit painting differs outside its swap boxes', int(diff.sum()))
        B = lambda o: (o['x0'], o['y0'], o['x1'], o['y1'])
        wells = {}
        for side in ('left', 'right'):
            poly = outline(a, B(g['buttonWells'][side]))
            C, radii = fit_quad(poly)
            xs, ys = [q[0] for q in C], [q[1] for q in C]
            wells[side] = {'poly': poly, 'corners': C, 'r': radii, 'box': (min(xs), min(ys), max(xs), max(ys))}
        led, led_r = rrect(a, B(g['ledWindow']), w=10)
        ctr, ctr_r = rrect(a, B(g['counterWindow']), w=10)
        f = g['screenFace']
        T[look] = {
            'face': (f['x0'], f['y0'], f['x1'], f['y1']),
            'led': led, 'ledR': led_r, 'ctr': ctr, 'ctrR': ctr_r,
            'lamps': [{'body': B(lp['body']), 'swap': B(lp['litSwapBox'])} for lp in g['lamps']],
            'wells': wells,
            'top': g['nameLabel']['y0'],
            'name': B(g['nameLabel']),
        }
    # ONE corner radius a look (the fresh-eyes review, Dec 21: per-corner estimates ran 16–44 px and the larger ones left dark wedges of the
    # painted corner / a crescent of the bevel showing): the SMALLEST measured on that painting — the glass then always reaches the corner
    for look in LOOKS:
        r = min(min(T[look]['wells'][s]['r']) for s in ('left', 'right'))
        for s in ('left', 'right'): T[look]['wells'][s]['r'] = [r] * 4
    json.dump(T, open(TRACE, 'w', encoding='utf-8', newline='\n'), indent=1)
    for look in LOOKS:
        t = T[look]
        print(look, 'led', [round(v, 1) for v in t['led']], 'ctr', [round(v, 1) for v in t['ctr']])
        for s in ('left', 'right'): print('  well', s, [round(v, 1) for v in t['wells'][s]['box']], 'corners', [[round(v, 1) for v in c] for c in t['wells'][s]['corners']], 'r', [round(v, 1) for v in t['wells'][s]['r']])
    return T

def pic_of(look, lit=False):
    """the shipped-size picture: the UPSCALE (Real-ESRGAN 4x, MODEL) brought down by LANCZOS — never a plain stretch of the 720 original"""
    name = look + ('-lit' if lit else '')
    up = os.path.join(UPS, f'{name}-{MODEL}.png')
    if os.path.exists(up):
        im = Image.open(up).convert('RGB')
        assert im.size == (NW * 4, NH * 4), (up, im.size)
        return im.resize((PW, PH), Image.LANCZOS), 'esrgan'
    if os.environ.get('CC_PROVISIONAL') != '1':
        raise SystemExit(f'no upscale at {up} — run Real-ESRGAN first (or CC_PROVISIONAL=1 for a local look only: never shipped)')
    return Image.open(os.path.join(SRC, name + '.png')).convert('RGB').resize((PW, PH), Image.LANCZOS), 'PROVISIONAL'

def P(v): return round(v * K, 1)

def overlay(out):
    T = json.load(open(TRACE, encoding='utf-8'))
    os.makedirs(out, exist_ok=True)
    for look in LOOKS:
        im, how = pic_of(look)
        d = ImageDraw.Draw(im)
        t = T[look]
        R = lambda b, c, w=2: d.rectangle([P(b[0]), P(b[1]), P(b[2]), P(b[3])], outline=c, width=w)
        R(t['face'], (0, 255, 255)); R(t['led'], (255, 0, 255)); R(t['ctr'], (255, 0, 255)); R(t['name'], (255, 255, 0))
        for lp in t['lamps']:
            b = lp['body']; d.ellipse([P(b[0]), P(b[1]), P(b[2]), P(b[3])], outline=(0, 255, 0), width=2)
        for s in ('left', 'right'):
            w = t['wells'][s]
            pts = [(P(x), P(y)) for x, y in w['poly']]
            d.line(pts + [pts[0]], fill=(255, 200, 0), width=1)
            # the fitted outline, drawn as the path the glass uses
            import re as _re
            nums = [float(v) for v in _re.findall(r'-?[0-9.]+', quad_path(w['corners'], w['r'], 0, 0, K))]
            seg = []
            for i in range(4):
                a_, c_, b_ = nums[i * 6:i * 6 + 2], nums[i * 6 + 2:i * 6 + 4], nums[i * 6 + 4:i * 6 + 6]
                for tt in np.linspace(0, 1, 12):
                    seg.append(((1 - tt) ** 2 * a_[0] + 2 * (1 - tt) * tt * c_[0] + tt * tt * b_[0], (1 - tt) ** 2 * a_[1] + 2 * (1 - tt) * tt * c_[1] + tt * tt * b_[1]))
            d.line(seg + [seg[0]], fill=(255, 40, 40), width=2)
        im.save(os.path.join(out, f'overlay-{look}.png'))
        # 3x crops of the wells + the windows (the trace by eye)
        for nm, b in [('well-l', t['wells']['left']['box']), ('well-r', t['wells']['right']['box']), ('led', t['led']), ('ctr', t['ctr'])]:
            x0, y0, x1, y1 = [P(v) for v in b]
            c = im.crop((int(x0 - 30), int(y0 - 30), int(x1 + 30), int(y1 + 30)))
            c.resize((c.width * 2, c.height * 2), Image.NEAREST).save(os.path.join(out, f'overlay-{look}-{nm}.png'))
        print('overlay', look, how)

def compare(out):
    """the two models side by side at 3x phone size (1 picture px = 1 device px on a 430-pt phone at 3x; the crops x2 more): the console's
    edges, the name plate's lettering, the bezels, a lamp, a well's lip — for the pick (MODEL)"""
    os.makedirs(out, exist_ok=True)
    crops = {'name': (300, 120, 990, 280), 'lamps': (420, 280, 900, 460), 'bezel-left': (0, 380, 260, 640), 'well-lip': (90, 2120, 640, 2460),
             'corner-top-left': (0, 0, 300, 260), 'vents': (100, 2560, 700, 2796)}
    for look in LOOKS:
        for nm, box in crops.items():
            row = []
            for m in ('ultrasharp-4x', 'remacri-4x'):
                up = os.path.join(UPS, f'{look}-{m}.png')
                im = Image.open(up).convert('RGB').resize((PW, PH), Image.LANCZOS)
                c = im.crop(box); row.append(c.resize((c.width * 2, c.height * 2), Image.NEAREST))
            lz = Image.open(os.path.join(SRC, look + '.png')).convert('RGB').resize((PW, PH), Image.LANCZOS).crop(box)
            row.insert(0, lz.resize((lz.width * 2, lz.height * 2), Image.NEAREST))
            W = sum(r.width for r in row) + 20 * (len(row) - 1)
            sheet = Image.new('RGB', (W, row[0].height), (255, 0, 255))
            x = 0
            for r in row: sheet.paste(r, (x, 0)); x += r.width + 20
            sheet.save(os.path.join(out, f'compare-{look}-{nm}.png'))
    print('compare: left = a plain LANCZOS stretch (for reference only) · middle = 4x-UltraSharp · right = 4x-Remacri')

def pack():
    T = json.load(open(TRACE, encoding='utf-8'))
    L = json.load(open(os.path.join(SRC, 'layout.json'), encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    how = set()
    for look in LOOKS:
        im, h1 = pic_of(look); how.add(h1)
        im.save(os.path.join(OUT, look + '.webp'), 'WEBP', quality=82, method=6)
        im.resize((860, 1864), Image.LANCZOS).save(os.path.join(OUT, look + '-2x.webp'), 'WEBP', quality=80, method=6)
        b = im.resize((72, 156), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
        ImageEnhance.Brightness(b).enhance(0.45).save(os.path.join(OUT, look + '-blur.webp'), 'WEBP', quality=70, method=6)
        # THE LIT LAMPS: the -lit painting's three swap boxes (picture px, whole px around each) side by side in ONE sprite
        lit, h2 = pic_of(look, True); how.add(h2)
        boxes = []
        for lp in T[look]['lamps']:
            x0, y0, x1, y1 = lp['swap']
            boxes.append((math.floor(x0 * K), math.floor(y0 * K), math.ceil(x1 * K), math.ceil(y1 * K)))
        sw = sum(b[2] - b[0] for b in boxes); sh = max(b[3] - b[1] for b in boxes)
        sprite = Image.new('RGB', (sw, sh)); x = 0; place = []
        for b in boxes:
            sprite.paste(lit.crop(b), (x, 0)); place.append([x, b[0], b[1], b[2] - b[0], b[3] - b[1]]); x += b[2] - b[0]
        sprite.save(os.path.join(OUT, look + '-lamps.webp'), 'WEBP', quality=88, method=6)
        T[look]['litSprite'] = place          # [sprite x, picture x, picture y, w, h] per lamp
    files = {f: os.path.getsize(os.path.join(OUT, f)) for f in sorted(os.listdir(OUT))}
    S = lambda b: [P(v) for v in b]
    pics = {}
    for look in LOOKS:
        t = T[look]
        wells = {}
        for s in ('left', 'right'):
            w = t['wells'][s]
            # the fitted outline as an SVG path in the picture's px, from its box's top-left (straight sides + quadratic fillets)
            x0, y0 = P(w['box'][0]), P(w['box'][1])
            wells[s] = {'box': S(w['box']), 'path': quad_path(w['corners'], w['r'], x0, y0, K)}
        pics[look] = {'face': S(t['face']), 'led': S(t['led']), 'ledR': S(t['ledR']), 'ctr': S(t['ctr']), 'ctrR': S(t['ctrR']), 'name': S(t['name']), 'top': P(t['top']),
                      'lamps': [{'body': S(lp['body']), 'lit': t['litSprite'][i]} for i, lp in enumerate(t['lamps'])], 'wells': wells}
    J = lambda o: json.dumps(o, separators=(',', ':'))
    tag = 'Real-ESRGAN ' + MODEL + ' (ncnn, CPU)' if how == {'esrgan'} else 'PROVISIONAL (a LANCZOS stand-in — NEVER SHIPPED)'
    lines = [
      "// COAST CLEAR — THE RADAR: THE PICTURES. GENERATED by scripts/coastclear-pack/pack.py — never edit by hand (docs/coastclear.md \"THE RADAR\").",
      "// Grok's painted radar console (night / day), upscaled by " + tag + ", 1290 x 2796 px = a 430 x 932 pt phone at 3x (`src`),",
      "// its LOW TIER 860 x 1864 (`src2`), a tiny pre-blurred copy (`blur`) + the three LIT lamps (`lampSprite` — one sprite: [sprite x, picture x, y, w, h]).",
      "// THE TRACE in the picture's own px (/ 3 = pt at 430): face = the CRT glass · led / ctr = the time's + the beacons' windows · name = the name",
      "// plate's glass · top = its top (kept under the status bar) · lamps[].body = each dome · wells.left / .right = the button wells' INNER",
      "// OPENING (box + its traced outline: an SVG path in picture px from the box's top-left). FILES = every file's bytes (THE BUDGET — tests/cc-radar.test.mjs).",
      "const u = f => new URL(`../../../assets/coastclear/${f}`, import.meta.url).href;",
      f"export const PIC_W = {PW}, PIC_H = {PH}, PX_PT = 3;",
      f"export const UPSCALE = {json.dumps(tag)};",
      "export const PICS = Object.freeze({",
    ]
    for look in LOOKS:
        lines.append(f"  {look}: Object.freeze({{ ...{J(pics[look])}, src: u('{look}.webp'), src2: u('{look}-2x.webp'), blur: u('{look}-blur.webp'), lampSprite: u('{look}-lamps.webp') }}),")
    lines += ["});", "export const FILES = Object.freeze({"]
    for f, n in files.items(): lines.append(f"  '{f}': {n},")
    lines += ["});", ""]
    open(ART, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
    print('packed', tag, sum(files.values()), 'bytes', files)

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'pack'
    if cmd == 'trace': trace()
    elif cmd == 'overlay': overlay(sys.argv[2])
    elif cmd == 'compare': compare(sys.argv[2])
    elif cmd == 'pack': pack()
