# THE PASSWORD — THE MOMENTS' PIECES (LOOK PASS 2 — docs/password.md "THE MOMENTS + THE SOUNDS"). Offline, never on the site; run by
# pack.py (`python -P -E scripts/password-pack/pack.py`). THE ONE RULE (the owner): NO new art — every moving piece is CUT FROM Grok's own
# paintings (Downloads\grok\password\redo2\*.png since Dec 20 — RAW ART OFF GIT); light + shadow are the only things added, and those only as light.
# BIGGER TILES (Dec 20): the redo2 paintings changed ONLY the tile panel (bigger; on the back screens its top rail moved up to y 772, over the
#   wheel's lower bracket) — the peephole, the door's edge + both wheels are the Dec 19 pixels. The panel's frame is IN FRONT of the wheel: the
#   turning layers are clipped at the frame's top (`clip`). By day the wheel's lowest handle now runs behind that rail — its hidden tip is cut
#   from the Dec 19 painting (Downloads\grok\password\redo\back-day.png: the same wheel, the tip in full), so a turn never brings a cut-off
#   handle round; the handles' geometry + shadows are measured there too, the plate + every pixel above the rail are the new painting's.
#
# THE PEEPHOLE (the front door's slot — night: a rounded slot, the knob over its middle; day: a square slot, the knob at its left):
#   peep-<pic>.webp = the slot's sliding COVER, cut from the plate's own brass band next to the slot (a thin band + its mirror image, so it
#   has no seam), in the shade of the recess it slides in (the upper lip's shadow, a faint lower edge) + a darker leading edge. It is shown only
#   through the slot's opening (a rounded box — its measured place + corner), so it slides BEHIND the painted frame. The slot behind it = the
#   painting's own dark slot. knob-front-night.webp = the painting's own knob (a disc), drawn over the cover (night only: day's knob is not in
#   the opening).
# THE VAULT WHEEL: to turn it, the PLATE BEHIND IT — built from the painting itself: in polar coordinates round the wheel's measured centre
#   each spoke's band (its measured axis + width) is filled ALONG THE CIRCLE from both sides (a straight blend of the two edges' light + a
#   mirror clone of their grain — the light runs on smoothly, the grain carries on; never a radius' median: near the hub the spokes cover
#   most of a ring); by day the handles' band is filled round the ROUND DOOR's own centre (measured on its rim — it is not the wheel's) and
#   the straight brass band above + the panel frame below along their own rows. Then the turning SPRITE = the painting where it differs from
#   the plate (night: the hub + the six spokes inside the still ring; day: the whole wheel disc + the eight handles, their edges matted
#   against the plate). By day the handles' painted SHADOWS are lifted off the plate too and carried as their own layer (the shadow cut from
#   the painting: how much darker it is than the plate) that turns about a point offset by the light's direction — the shadow stays below-
#   right of its handle, as the window's light would keep it.
#   wheel-<pic>.webp (the sprite, RGBA) · wheel-<pic>-plate.webp (the plate over the patch it changes) · wheel-back-day-shadow.webp.
#   At rest the game shows the painting itself (these layers are off): the turn's composite at 0° = the painting (mean |Δ| < 1 / 255).
# THE LIGHT (no file): the door's edge (the seam between the leaf + the jamb, measured) and the back room's panel frame (its outer box).
import os
import numpy as np
from PIL import Image, ImageFilter

def lum(a): return a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114

def bil(img, x, y):
    x0 = np.clip(np.floor(x).astype(int), 0, img.shape[1] - 2); y0 = np.clip(np.floor(y).astype(int), 0, img.shape[0] - 2)
    fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
    return img[y0, x0] * (1 - fx) * (1 - fy) + img[y0, x0 + 1] * fx * (1 - fy) + img[y0 + 1, x0] * (1 - fx) * fy + img[y0 + 1, x0 + 1] * fx * fy

def box(v, n):
    k = np.ones(n) / n
    return np.stack([np.convolve(np.pad(v[:, c], (n // 2, n // 2), mode='wrap'), k, 'valid') for c in range(v.shape[1])], 1)

def fill_rows(P, MP, R=None, wrap=True):
    """fill the masked runs of every row: a straight blend of the two edges' local means + a mirror clone of their grain (both sides)"""
    T = P.shape[1]; Q = P.copy()
    for i in range(P.shape[0]):
        m = MP[i]
        if not m.any() or m.all(): continue
        w = max(2, int(round(4 / (2 * np.pi * max(R[i], 1)) * T))) if wrap else 4
        row = P[i]; lo = box(row, 2 * w + 1); hi = row - lo
        idx = np.where(m)[0]; runs = []; st = pv = idx[0]
        for t in idx[1:]:
            if t != pv + 1: runs.append((st, pv)); st = t
            pv = t
        runs.append((st, pv))
        if wrap and len(runs) > 1 and runs[0][0] == 0 and runs[-1][1] == T - 1: runs = [(runs[-1][0] - T, runs[0][1])] + runs[1:-1]
        for s0, s1 in runs:
            a0 = s0 - 1; b0 = s1 + 1; n = b0 - a0
            if not wrap and (a0 < 0 or b0 >= T): continue
            la = row[[(a0 - j) % T for j in range(w)]].mean(0); lb = row[[(b0 + j) % T for j in range(w)]].mean(0)
            for t in range(s0, s1 + 1):
                u = (t - a0) / n
                Q[i, t % T] = (1 - u) * la + u * lb + (1 - u) * hi[(a0 - (t - a0)) % T] + u * hi[(b0 + (b0 - t)) % T]
    return Q

def polar_fill(a, M, c, rmax, dr=0.5, T=2048):
    """the masked pixels of `a` filled along the circles round `c` (fill_rows in polar coordinates), back to the picture"""
    cx, cy = c; R = np.arange(0, rmax, dr); th = np.arange(T) * 2 * np.pi / T
    GX = cx + R[:, None] * np.cos(th)[None]; GY = cy - R[:, None] * np.sin(th)[None]
    P = bil(a, GX, GY); MP = bil(M[..., None], GX, GY)[..., 0] > 0.5
    Q = fill_rows(P, MP, R)
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(float)
    rr = np.hypot(xx - cx, yy - cy); tt = np.mod(np.arctan2(-(yy - cy), xx - cx), 2 * np.pi)
    sel = (M > 0) & (rr < rmax - 1)
    out = a.copy(); mk = np.clip(M[sel], 0, 1)[:, None]
    out[sel] = a[sel] * (1 - mk) + bil(Q, tt[sel] / (2 * np.pi) * T, rr[sel] / dr) * mk
    return out

def blur(m, r): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255
def grow(m, n): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(n))).astype(float) / 255
def save_rgb(arr, path, q=88): Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(path, 'WEBP', quality=q, method=6)
def save_rgba(rgb, alpha, path, q=90):
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8), 'RGBA').save(path, 'WEBP', quality=q, alpha_quality=100, method=6)

# ---------------------------------------------------------------- THE PEEPHOLE
# box = the slot's opening (x, y, w, h — picture px) · r = its corner · band = the brass rows the cover is cut from (night: the plate's
# band over the slot, as tall as the slot; day: the band under it, too thin — it + its mirror image) ·
# knob = (cx, cy, r) when it stands over the opening
PEEP = {
  'front-night': {'box': (481, 385, 343, 31), 'r': 14, 'band': (343, 374), 'knob': (652, 400, 21)},
  'front-day':   {'box': (548, 451, 244, 30), 'r': 3, 'band': (486, 501), 'knob': None},
}
# the door's edge (the seam between the leaf + the jamb, picture x) — THE LIGHT runs down it from the door's top to the plate
# (BIGGER TILES — THE REVIEW, rounds 2 + 4: by night the seam's darkest column is x 1104–1106 (the mean of y 60–480); 1086 lay on the iron strap)
EDGE = {'front-night': 1105, 'front-day': 1102}

def peephole(name, a, out):
    c = PEEP[name]; x, y, w, h = c['box']; b0, b1 = c['band']
    band = a[b0:b1, x:x + w]
    cov = band if band.shape[0] >= h else np.concatenate([band, band[::-1]], 0)      # (a thin band + its mirror: no seam)
    cov = np.asarray(Image.fromarray(cov.astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(float)
    g = np.linspace(0, 1, h)[:, None]
    shade = 0.52 + 0.30 * np.clip(g * 1.6, 0, 1) - 0.10 * np.clip((g - 0.85) / 0.15, 0, 1)   # (the recess: the upper lip's shadow)
    cov = cov * shade[..., None]
    e = np.linspace(0, 1, 6); cov[:, -6:] *= (1 - 0.45 * e)[None, :, None]           # (the leading edge, a little darker)
    save_rgb(cov, os.path.join(out, f'peep-{name}.webp'), 90)
    rec = {'box': [x, y, w, h], 'r': c['r'], 'cover': f'peep-{name}.webp'}
    if c['knob']:
        kx, ky, kr = c['knob']; s = kr + 3
        sub = a[ky - s:ky + s, kx - s:kx + s]
        yy, xx = np.mgrid[-s:s, -s:s] + 0.5
        al = np.clip(kr + 0.75 - np.hypot(xx, yy), 0, 1)
        save_rgba(sub, al, os.path.join(out, f'knob-{name}.webp'), 92)
        rec['knob'] = {'c': [kx, ky], 'r': s, 'src': f'knob-{name}.webp'}
    return rec

# ---------------------------------------------------------------- THE VAULT WHEEL
# c = the wheel's centre (fitted: the rings' angular spread least) · the panel's outer frame box (THE LIGHT round it)
WHEEL = {
  'back-night': {'c': (647.0, 540.5), 'N': 6, 'ph': 31.75, 'zone': (57, 132), 'hub': 57.5, 'rmax': 170},
  'back-day':   {'c': (660.0, 568.5), 'axes': [0.75, 45.75, 93.25, 137.0, 179.25, 222.25, 267.5, 315.5], 'disc': 167.5, 'zone': (167.5, 247),
                 'tips': [234, 230, 242, 234, 237, 237, 234, 234], 'door': (661.0, 583.0), 'shadow': (4, 11)},
}
OLD_DAY = os.path.join('..', 'redo', 'back-day.png')   # (relative to the source folder: the Dec 19 back room by day — the lowest handle's tip)

def wheel_night(a, out):
    C = WHEEL['back-night']; cx, cy = C['c']; z0, z1 = C['zone']
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(float)
    rr = np.hypot(xx - cx, yy - cy); tt = np.mod(np.arctan2(-(yy - cy), xx - cx), 2 * np.pi)
    # each spoke's band: its axis (6 at 60°, the phase fitted) + its half-width at each radius (measured: where the painting leaves the
    # ring's median by > 16 — the widest of the six, + 3 px) — measured in polar coordinates
    dr, T = 0.5, 2048; R = np.arange(0, C['rmax'], dr); th = np.arange(T) * 2 * np.pi / T
    P = bil(a, cx + R[:, None] * np.cos(th)[None], cy - R[:, None] * np.sin(th)[None]); PL = lum(P)
    D = PL - np.median(PL, axis=1, keepdims=True)
    ax = np.radians(C['ph'] + np.arange(C['N']) * 360 / C['N'])
    zone = (R >= z0) & (R < z1); hw = np.zeros(len(R))
    for i, r in enumerate(R):
        if not zone[i]: continue
        wmax = 0
        for a0 in ax:
            for side in (1, -1):
                j = 0
                while j < 200:
                    t = int(round(a0 / (2 * np.pi) * T + side * j)) % T
                    if abs(D[i, t]) < 16 and j * 2 * np.pi / T * r > 2: break
                    j += 1
                wmax = max(wmax, j * 2 * np.pi / T * r)
        hw[i] = min(wmax + 3, 40)
    hw = np.convolve(np.pad(hw, 4, mode='edge'), np.ones(9) / 9, 'valid') * zone
    hwr = np.interp(rr, R, hw + 3) * ((rr >= z0) & (rr < z1))
    d = np.min(np.abs(np.angle(np.exp(1j * (tt[None] - ax[:, None, None])))), 0) * rr
    M = np.clip(hwr - d + 0.5, 0, 1) * (hwr > 0)
    plate = polar_fill(a, M, (cx, cy), C['rmax'])
    alpha = np.maximum(np.clip(np.abs(a - plate).max(2) / 22, 0, 1), np.clip(C['hub'] + 0.75 - rr, 0, 1)) * (rr < C['rmax'] - 2)
    return finish_wheel('back-night', a, plate, alpha, M, C['rmax'], out, a)

def wheel_day(a, out, clip=None, old=None):
    """a = the painting (the plate + every pixel above the frame's top `clip`); old = the Dec 19 painting (the handles' geometry + shadows,
    the lowest handle's tip under the rail)"""
    new = a
    if old is not None: a = old
    C = WHEEL['back-day']; cx, cy = C['c']; R0, R1 = C['zone']; AX = np.radians(C['axes']); TIP = np.array(C['tips'], float)
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(float)
    rr = np.hypot(xx - cx, yy - cy); tt = np.mod(np.arctan2(-(yy - cy), xx - cx), 2 * np.pi)
    hw = lambda r: np.where(r < 190, 14.5, 19.5)                                    # (the collar · the handle — measured on the unwrapped wheel)
    dd = np.abs(np.angle(np.exp(1j * (tt[None] - AX[:, None, None])))) * rr[None]
    kk = np.argmin(dd, 0); d = np.take_along_axis(dd, kk[None], 0)[0]; tip = TIP[kk]
    sil = ((d < hw(rr)) & (rr >= R0) & (rr < tip)).astype(float)
    silsoft = blur(np.clip(hw(rr) + 1 - d, 0, 1) * np.clip(tip + 1 - rr, 0, 1) * (rr >= R0 - 1), 0.6)
    sx, sy = C['shadow']; shadow_reg = np.zeros_like(sil)
    for k in np.linspace(0, 1.25, 12):                                               # (the handle's own shadow: down + right of it)
        shadow_reg = np.maximum(shadow_reg, np.roll(np.roll(sil, int(round(sy * k)), 0), int(round(sx * k)), 1))
    M = np.maximum(grow(sil, 5), grow(shadow_reg, 5)); M[rr < R0] = 0; M[rr > R1 + 20] = 0
    def plate_of(img, low):
        # (the frame below: Dec 19's rows 792–840 filled along their rows; since the redo2 rail (y ≥ clip) stands IN FRONT, it is the painting)
        BAND = ((yy >= 318) & (yy <= 360)) | (yy >= low)
        pl = polar_fill(img, M * (~BAND), C['door'], R1 + 40)                         # (round the ROUND DOOR's centre)
        for ya, yb, xa, xb in [(318, 361, 628, 694)] + ([(792, 840, 612, 694)] if low == 792 else []):   # (the straight band (+ the old frame): along their rows)
            MM = M.copy(); MM[ya:yb, xa:xb] = np.maximum(MM[ya:yb, xa:xb], 1.0)
            sub = pl[ya:yb].copy(); filled = fill_rows(sub, MM[ya:yb] > 0, wrap=False)
            mk = np.clip(MM[ya:yb], 0, 1)[..., None]; pl[ya:yb] = sub * (1 - mk) + filled * mk
        return pl
    plate = plate_of(a, 792)
    for ya, yb, xa, xb in [(318, 361, 628, 694), (792, 840, 612, 694)]: M[ya:yb, xa:xb] = np.maximum(M[ya:yb, xa:xb], 1.0)
    core = np.clip(hw(rr) - 5 - d, 0, 1) * np.clip(tip - 5 - rr, 0, 1)
    diff = np.clip((np.abs(a - plate).max(2) - 9) / 16, 0, 1)
    hand = blur(np.maximum(core, silsoft * diff) * (rr >= R0 - 1), 0.5)
    alpha = np.maximum(np.clip(C['disc'] + 0.6 - rr, 0, 1), hand)
    ratio = np.clip(lum(a) / np.maximum(lum(plate), 1), 0, 1.2)
    shad = blur(np.clip(1 - ratio, 0, 0.85) * (1 - silsoft) * (M > 0), 1.2)
    if old is not None:
        # (the redo2 painting: the plate cut from it (above the rail); the sprite's pixels = it above the rail, Dec 19's below — the tip)
        plate = plate_of(new, clip)
        spr = np.where((yy < clip)[..., None], new, a)
    else: spr, new = a, a
    rec = finish_wheel('back-day', spr, plate, alpha, M, R1 + 24, out, new)
    if old is not None: rec['rail'] = rail_day(new, clip, out)
    # the shadow layer (black, its alpha = the painted shadow), over the sprite's own box
    x0, y0, S = rec['box'][0], rec['box'][1], rec['box'][2]
    save_rgba(np.zeros((S, S, 3)), shad[y0:y0 + S, x0:x0 + S], os.path.join(out, 'wheel-back-day-shadow.webp'), 90)
    rec['shadow'] = {'src': 'wheel-back-day-shadow.webp', 'off': [sx, sy]}
    # THE EVEN-LIT COPY (THE REVIEW: the window's light is painted INTO the wheel — turned, it is lit from the lower right): the same sprite with
    # its broad light evened round each circle (its own luminance, blurred wide, over that blur's average round the circle), shown only
    # mid-spin — the painted copy hands over to it as the wheel gathers speed + takes back before it stops
    sub = spr[y0:y0 + S, x0:x0 + S]; al = alpha[y0:y0 + S, x0:x0 + S]
    Ls = lum(sub) * al; wgt = blur(al, 14) + 1e-3
    broad = blur(np.clip(Ls / 255, 0, 1), 14) * 255 / wgt
    yy2, xx2 = np.mgrid[0:S, 0:S].astype(float); r2 = np.hypot(xx2 - (cx - x0), yy2 - (cy - y0)).astype(int)
    tot = np.bincount(r2.ravel(), (broad * al).ravel(), minlength=S); n = np.bincount(r2.ravel(), al.ravel(), minlength=S)
    ring = (tot / np.maximum(n, 1e-3))[np.clip(r2, 0, S - 1)]
    flat = sub * np.clip(ring / np.maximum(broad, 1), 0.55, 1.7)[..., None]
    save_rgba(flat, al, os.path.join(out, 'wheel-back-day-even.webp'), 74)   # (seen mid-spin only: q 74)
    rec['even'] = 'wheel-back-day-even.webp'
    # (the check: the turn at 0° composited = the painting)
    comp = plate * (1 - shad[..., None])
    comp = comp * (1 - alpha[..., None]) + spr * alpha[..., None]
    lim = min(y0 + S, clip) if clip else y0 + S                                     # (above the rail: below it the painting's own frame shows)
    rec['rest'] = round(float(np.abs(comp - new)[y0:lim, x0:x0 + S].mean()), 3)
    return rec

# THE RAIL'S CONTACT SHADOW (BIGGER TILES — THE REVIEW): by day the lowest peg stands on the panel's new top rail and the painting puts its
# shadow there (y 774–793). The rail is IN FRONT (never turns), so that shadow would stay when the peg turns away: the rail under it is filled
# along its rows (the light runs on from both sides) — wheel-back-day-rail.webp — and the game CROSSFADES it in over the painting as the wheel
# moves, out as it settles (its opacity only: at rest it is off — the painting, exactly).
RAIL_DAY = (594, 773, 676, 795)   # (x0, y0, x1, y1 — the rail under the lowest peg)

def rail_day(a, clip, out):
    x0, y0, x1, y1 = RAIL_DAY
    sub = a[y0:y1].copy(); L = lum(sub)
    m = np.zeros(L.shape, bool); m[:, x0:x1] = L[:, x0:x1] < 46
    m = grow(m.astype(float), 5) > 0.5; m[:, :x0 - 6] = False; m[:, x1 + 6:] = False
    mb = blur(m.astype(float), 1.0)[..., None]
    clean = sub * (1 - mb) + fill_rows(sub, m, wrap=False) * mb                     # (the painting itself outside the shadow)
    X0, X1 = x0 - 8, x1 + 8
    save_rgb(clean[:, X0:X1], os.path.join(out, 'wheel-back-day-rail.webp'), 90)
    return {'box': [X0, y0, X1 - X0, y1 - y0], 'src': 'wheel-back-day-rail.webp'}

def finish_wheel(name, a, plate, alpha, M, rmax, out, base):
    cx, cy = WHEEL[name]['c']; S = int(np.ceil(rmax)) + 2
    x0, y0 = int(round(cx)) - S, int(round(cy)) - S
    save_rgba(a[y0:y0 + 2 * S, x0:x0 + 2 * S], alpha[y0:y0 + 2 * S, x0:x0 + 2 * S], os.path.join(out, f'wheel-{name}.webp'), 90)
    # the plate: only the patch it changes (its bounding box, + 2 px)
    ys, xs = np.where(np.abs(plate - base).max(2) > 0.5)
    px0, py0, px1, py1 = int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3
    save_rgb(plate[py0:py1, px0:px1], os.path.join(out, f'wheel-{name}-plate.webp'), 90)
    comp = plate * (1 - alpha[..., None]) + a * alpha[..., None]
    return {'c': [cx, cy], 'box': [x0, y0, 2 * S], 'src': f'wheel-{name}.webp', 'plate': f'wheel-{name}-plate.webp',
            'plateBox': [px0, py0, px1 - px0, py1 - py0], 'rest': round(float(np.abs(comp - base)[y0:y0 + 2 * S, x0:x0 + 2 * S].mean()), 3)}

def build(src, out, frames):
    """every moment's pieces → `out`; returns THE MOMENTS' table (art.js#MOMENTS — file names are made into addresses by pack.py).
    frames = each picture's panel frame box (x0, y0, x1, y1 — slots.json): the back room's light round it + the wheel's clip at its top"""
    T = {}
    for name in ('front-night', 'front-day'):
        a = np.asarray(Image.open(os.path.join(src, name + '.png')).convert('RGB')).astype(float)
        T[name] = {'peep': peephole(name, a, out), 'edge': EDGE[name]}
    a = np.asarray(Image.open(os.path.join(src, 'back-night.png')).convert('RGB')).astype(float)
    T['back-night'] = {'wheel': dict(wheel_night(a, out), clip=frames['back-night'][1]), 'panel': frames['back-night']}
    a = np.asarray(Image.open(os.path.join(src, 'back-day.png')).convert('RGB')).astype(float)
    od = os.path.normpath(os.path.join(src, OLD_DAY)); old = np.asarray(Image.open(od).convert('RGB')).astype(float) if os.path.exists(od) else None
    assert old is not None, 'the Dec 19 back room by day (the lowest handle\'s tip) is missing: ' + od
    T['back-day'] = {'wheel': dict(wheel_day(a, out, frames['back-day'][1], old), clip=frames['back-day'][1]), 'panel': frames['back-day']}
    for n in ('back-night', 'back-day'): print(f'{n}: the turn at 0 degrees vs the painting, mean |d| {T[n]["wheel"]["rest"]} / 255')
    return T
