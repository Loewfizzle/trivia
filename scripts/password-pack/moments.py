# THE PASSWORD — THE MOMENTS' PIECES BY NIGHT (LOOK PASS 2 — docs/password.md "THE MOMENTS + THE SOUNDS"). Offline, never on the site; run by
# pack.py (`python -P -E scripts/password-pack/pack.py`). THE ONE RULE (the owner): NO new art — every moving piece is CUT FROM Grok's own
# paintings (Downloads\grok\password\redo2\*.png — RAW ART OFF GIT); light + shadow are the only things added, and those only as light.
# NIGHT ONLY since THE JAPANESE MORNING (Dec 27): the day has no peephole and no vault wheel (the day's cutter is in git, before that pass).
#
# THE PEEPHOLE (the front door's slot — a rounded slot, the knob over its middle):
#   peep-front-night.webp = the slot's sliding COVER, cut from the plate's own brass band over the slot, in the shade of the recess it slides in
#   (the upper lip's shadow, a faint lower edge) + a darker leading edge. It is shown only through the slot's opening (a rounded box — its
#   measured place + corner), so it slides BEHIND the painted frame. The slot behind it = the painting's own dark slot. knob-front-night.webp
#   = the painting's own knob (a disc), drawn over the cover.
# THE VAULT WHEEL: to turn it, the PLATE BEHIND IT — built from the painting itself: in polar coordinates round the wheel's measured centre
#   each spoke's band (its measured axis + width) is filled ALONG THE CIRCLE from both sides (a straight blend of the two edges' light + a
#   mirror clone of their grain — the light runs on smoothly, the grain carries on; never a radius' median: near the hub the spokes cover
#   most of a ring). Then the turning SPRITE = the painting where it differs from the plate (the hub + the six spokes inside the still ring).
#   wheel-back-night.webp (the sprite, RGBA) · wheel-back-night-plate.webp (the plate over the patch it changes).
#   At rest the game shows the painting itself (these layers are off): the turn's composite at 0° = the painting (mean |Δ| < 1 / 255).
# THE LIGHT (no file): the door's edge (the seam between the leaf + the jamb, measured) and the back room's panel frame (its outer box).
import os
import numpy as np
from PIL import Image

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

def save_rgb(arr, path, q=88): Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(path, 'WEBP', quality=q, method=6)
def save_rgba(rgb, alpha, path, q=90):
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8), 'RGBA').save(path, 'WEBP', quality=q, alpha_quality=100, method=6)

# ---------------------------------------------------------------- THE PEEPHOLE
# box = the slot's opening (x, y, w, h — picture px) · r = its corner · band = the brass rows the cover is cut from (the plate's band over the slot) ·
# knob = (cx, cy, r) when it stands over the opening
PEEP = {
  'front-night': {'box': (481, 385, 343, 31), 'r': 14, 'band': (343, 374), 'knob': (652, 400, 21)},
}
# the door's edge (the seam between the leaf + the jamb, picture x) — THE LIGHT runs down it from the door's top to the plate
# (BIGGER TILES — THE REVIEW, rounds 2 + 4: by night the seam's darkest column is x 1104–1106 (the mean of y 60–480); 1086 lay on the iron strap)
EDGE = {'front-night': 1105}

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
}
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
    a = np.asarray(Image.open(os.path.join(src, 'front-night.png')).convert('RGB')).astype(float)
    T = {'front-night': {'peep': peephole('front-night', a, out), 'edge': EDGE['front-night']}}
    a = np.asarray(Image.open(os.path.join(src, 'back-night.png')).convert('RGB')).astype(float)
    T['back-night'] = {'wheel': dict(wheel_night(a, out), clip=frames['back-night'][1]), 'panel': frames['back-night']}
    print(f'back-night: the turn at 0 degrees vs the painting, mean |d| {T["back-night"]["wheel"]["rest"]} / 255')
    return T
