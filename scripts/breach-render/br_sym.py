# BREACH — P1: THE SIX SYMBOLS as HEIGHT FIELDS (docs/breach.md "THE SYMBOLS") — run by SYSTEM Python:  python br_sym.py
#   The mock-up drew each symbol as a SHADED PICTURE on a card (its sym.py). Here the same shapes are kept as what they were underneath
#   — a height + a mask — and the scene builds a REAL carved relief from each (br_scene.py#symbol): one family, one stone, one chisel.
#   ONE RULE FOR ALL SIX: what must read when the key is LIT (the symbol BLACK on its blaze) is CUT THROUGH — the alien's eyes, the
#   skull's sockets + nose, the B's counters, the gap inside Saturn's ring, the pyramid's eye — so each outline tells itself with no
#   colour and no shading. Each is then fitted into br_common.SYM_FIT: clear of its key's edge all round.
import math, os
import br_common as C
C.deps('sys')
import numpy as np, cv2
from shapely.geometry import Polygon, Point, box
from shapely.affinity import rotate, scale, translate
from shapely.ops import unary_union

os.makedirs(C.SYM, exist_ok=True)
n = 720; R = 1.6
ax = np.linspace(-R, R, n, dtype=np.float32); X, Y = np.meshgrid(ax, -ax); PX = 2 * R / n
G = lambda i, s: cv2.GaussianBlur(np.asarray(i, np.float32), (0, 0), s)

def rast(g):
    m = np.zeros((n * 2, n * 2), np.uint8); tp = lambda r: ((np.array(r.coords) * [1, -1] + R) / (2 * R) * n * 2).astype(np.int32)
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        t = np.zeros_like(m); cv2.fillPoly(t, [tp(p.exterior)], 255); [cv2.fillPoly(t, [tp(i)], 0) for i in p.interiors]; m = np.maximum(m, t)
    return cv2.resize(m, (n, n), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
def E(cx, cy, a, b, t=0):
    t = math.radians(t); x = (X - cx) * math.cos(t) + (Y - cy) * math.sin(t); y = -(X - cx) * math.sin(t) + (Y - cy) * math.cos(t); return (x / a) ** 2 + (y / b) ** 2
dome = lambda cx, cy, a, b, h, t=0: h * np.sqrt(np.clip(1 - E(cx, cy, a, b, t), 0, 1))
def smax(*hs, k=14): return np.log(sum(np.exp(k * h) for h in hs) - len(hs) + 1) / k
pit = lambda cx, cy, a, b, t=0, s=.16: 1 / (1 + np.exp((np.sqrt(E(cx, cy, a, b, t)) - 1) / s))
inside = lambda m: cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5) * PX
outside = lambda m: cv2.distanceTransform((m <= .5).astype(np.uint8), cv2.DIST_L2, 5) * PX
ell = lambda cx, cy, a, b, r=0: rotate(scale(Point(cx, cy).buffer(1, quad_segs=24), a, b), r)
rr = lambda cx, cy, hw, hh, r: box(cx - hw + r, cy - hh + r, cx + hw - r, cy + hh - r).buffer(r, quad_segs=8)
rng = np.random.default_rng(2); nz = G(rng.normal(0, 1, (n, n)), 3); nz /= nz.std(); nb = G(rng.normal(0, 1, (n, n)), 22); nb /= nb.std()

T0, EW = 0.10, 0.055        # every symbol stands on the same slab: T0 thick, its cut edge rounded over EW (the rim that catches light)
RELIEF = 0.42               # the tallest carving above the slab (the scene's glass sits just over it)

def finish(name, m, relief, grain=0.002, top=RELIEF, fit=1.0):
    """mask + relief -> the height the scene builds: the slab's rounded cut edge + the carving, fading in from the edge"""
    m = np.clip(m, 0, 1); d = inside(m)
    edge = T0 * np.sqrt(np.clip(1 - (1 - np.clip(d / EW, 0, 1)) ** 2, 0, 1))
    fade = np.clip(d / (EW * 1.6), 0, 1); fade = fade * fade * (3 - 2 * fade)
    r = np.clip(relief, 0, None); r = r / max(r[m > .5].max(), 1e-6) * top
    h = (edge + r * fade + nz * grain * fade) * (m > .5)      # (a fine tooth only: a lumpy grain read as clay, not stone)
    ys, xs = np.where(m > .5); x0, x1, y0, y1 = X[0, xs.min()], X[0, xs.max()], Y[ys.max(), 0], Y[ys.min(), 0]
    k = min(C.SYM_FIT[0] / ((x1 - x0) / 2), C.SYM_FIT[1] / ((y1 - y0) / 2)) * fit
    # what is CUT THROUGH (a hole the mask closes round): the scene sets a pane of smoked glass in each — black when the key is dark,
    # and when it is lit the blaze shows through it DIMMER than the glass around (a hole must never be the brightest thing in a key)
    ff = (m <= .5).astype(np.uint8); mk = np.zeros((n + 2, n + 2), np.uint8); cv2.floodFill(ff, mk, (0, 0), 2); holes = ff == 1
    hd = cv2.distanceTransform(holes.astype(np.uint8), cv2.DIST_L2, 5) * PX
    np.savez_compressed(f'{C.SYM}/{name}.npz', h=h.astype(np.float32), m=m.astype(np.float32), holes=hd.astype(np.float32), R=R, k=k, cx=(x0 + x1) / 2, cy=(y0 + y1) / 2)
    print(f'   {name:8s} box {x1 - x0:.2f} x {y1 - y0:.2f}  scale {k:.3f} -> {(x1 - x0) * k:.2f} x {(y1 - y0) * k:.2f}  (the fit: {2 * C.SYM_FIT[0]:.2f} x {2 * C.SYM_FIT[1]:.2f})')
    return h, m

def bevel(g, w, hh):
    m = rast(g); return m, hh * np.clip(inside(m) / w, 0, 1)

OUTS = {}
# ---- 0 THE LIGHTNING BOLT: chiselled to a ridge
bolt = Polygon([(.28, 1.25), (-.72, -.12), (-.08, -.12), (-.30, -1.25), (.74, .22), (.08, .22)]).buffer(.05)
m, h = bevel(bolt, .27, .30); OUTS['bolt'] = finish('bolt', m, h, top=.21)       # (a low ridge: lit, its faces must look UP at the glass, not sideways at the blaze)

# ---- 2 BITCOIN: the mock-up's letter, a flat-topped chisel cut
Bo = unary_union([box(-.62, -.95, -.28, .95), ell(.12, .47, .56, .48), ell(.2, -.45, .62, .50), box(-.45, -.95, .2, .95)])
Bi = unary_union([ell(.10, .46, .26, .20), box(-.28, .26, .10, .66), ell(.16, -.45, .30, .22), box(-.28, -.67, .16, -.23)])
btc = unary_union([Bo.difference(Bi), box(-.85, .73, -.3, .95), box(-.85, -.95, -.3, -.73)] + [box(x - .09, s * .9 - .22, x + .09, s * .9 + .22) for x in (-.18, .2) for s in (-1, 1)])
btc = rotate(btc, -8)
m, h = bevel(btc, .05, .20); OUTS['bitcoin'] = finish('bitcoin', m, h, fit=.90)       # (the widest letter: a little smaller, the same dark margin as the others)

# ---- 1 THE ALIEN: the grey's long skull, heavy brow, THE EYES CUT THROUGH
from scipy.interpolate import PchipInterpolator as P
def wid(y):
    t = np.clip((y + 1.22) / 2.42, 0, 1)
    return np.where((t > 0) & (t < 1), P([0, .04, .12, .28, .44, .60, .74], [.10, .17, .27, .47, .70, .88, .93])(np.minimum(t, .74)) * np.sqrt(np.clip(1 - (np.clip(t - .74, 0, 1) / .262) ** 2.2, 0, 1)) * np.sqrt(np.clip(t / .035, 0, 1)), 0)
w = G(np.tile(wid(Y[:, 0])[:, None], (1, n)), 5) + 1e-4; r = np.abs(X) / w; m = G((r < 1) & (Y < 1.2) & (Y > -1.22), 1.2)
h = .62 * np.sqrt(np.clip(1 - r ** 2.3, 0, 1)) * np.clip(w / .9, 0, 1) ** .55
ee = [(-.41, -.03, -37), (.41, -.03, 37)]
for cx, cy, t in ee:
    h -= .16 * pit(cx, cy, .50, .29, t, .10)                                                                  # the socket's bowl
    h += .21 * np.exp(-((np.sqrt(E(cx, cy, .50, .30, t)) - 1) / .11) ** 2) * (1 / (1 + np.exp(-(Y - cy - .02) / .05)))   # the brow over it
    h -= .12 * pit(cx * .92, -.52, .17, .24, 0, .32)                                                          # the hollow cheek
h += .08 * np.exp(-(X / .10) ** 2) * np.exp(-((Y + .35) / .28) ** 2)                                           # the ridge of the nose
for q in (-1, 1): h -= .08 * pit(q * .05, -.60, .022, .055, q * 14, .2)                                        # the nostrils
h -= .07 * np.exp(-((Y + .83 + .10 * X ** 2) / .018) ** 2) * (np.abs(X) < .17); h += .03 * np.exp(-((Y + .90) / .04) ** 2) * np.exp(-(X / .13) ** 2)   # the slit mouth
for q in (-1, 1): h += .022 * np.exp(-((X - q * (.28 + .13 * np.sin(Y * 7))) / .022) ** 2) * (Y > .48) * (Y < 1.0)   # the veins of the skull
h -= .08 * np.exp(-(X / .018) ** 2) * (Y > .22) * (Y < .95) * np.clip((Y - .22) / .2, 0, 1)                    # the furrow between the brows
for cx, cy, t in ee: m = m * (1 - G(E(cx, cy, .40, .212, t) < 1, 1.2))
OUTS['alien'] = finish('alien', m, h, grain=.003)

# ---- 3 THE SKULL + CROSSBONES: the sockets + the nose CUT THROUGH; the bones cross steep behind the jaw (a portrait X)
off = .30
S = lambda cy: cy + off
cr = dome(0, S(.38), .67, .68, .72); ck = [dome(q * .53, S(-.05), .24, .17, .56) for q in (-1, 1)]; mx = dome(0, S(-.20), .45, .42, .58); md = dome(0, S(-.60), .37, .27, .54)
jaw = [dome(q * .39, S(-.42), .13, .36, .44, q * -12) for q in (-1, 1)]; side = [dome(q * .58, S(.20), .15, .34, .30) for q in (-1, 1)]
sk = smax(cr, mx, md, *ck, *jaw, *side, k=16); ms = G(sk > .10, 1.3); h = sk.copy()
for q in (-1, 1):
    h += .17 * np.exp(-((np.sqrt(E(q * .285, S(.06), .26, .22, q * -27)) - 1) / .13) ** 2) * (1 / (1 + np.exp(-(Y - S(.06)) / .05)))    # the brow ridge
    h -= .20 * pit(q * .68, S(.22), .12, .26, 0, .3); h -= .28 * pit(q * .42, S(-.34), .09, .15, q * 20, .28)                              # the temple, under the cheekbone
ty = (Y < S(-.37)) & (Y > S(-.70)); tm = G(ty & (np.abs(X) < .33), 3)
gro = np.zeros_like(X)
for k in range(-3, 4): gro += np.exp(-((X - k * .095) / .014) ** 2)
h += tm * .06; h -= .22 * tm * np.clip(gro, 0, 1); h -= .22 * np.exp(-((Y - S(-.528) - .05 * X ** 2) / .017) ** 2) * (np.abs(X) < .34); h -= .05 * np.exp(-((Y - S(-.365)) / .02) ** 2) * (np.abs(X) < .28)
pts = np.array([(.10, .98), (.17, .83), (.12, .74), (.22, .62), (.20, .53), (.29, .47)]); cm = np.zeros((n, n), np.uint8)
cv2.polylines(cm, [((pts * [1, -1] + [0, -off] + R) / (2 * R) * n).astype(np.int32)], False, 255, 5, cv2.LINE_AA); h -= .10 * G(cm / 255., 2)      # the crack
holes = np.zeros_like(X)
for q in (-1, 1):
    holes = np.maximum(holes, G(E(q * .285, S(.050), .205, .160, q * -27) < 1, 1.2))                           # the sockets (tilted: a scowl)
    holes = np.maximum(holes, G(E(q * .052, S(-.225), .052, .112, q * -20) < 1, 1.0))                          # the nose: two leaves, joined
holes = np.maximum(holes, G(E(0, S(-.165), .035, .05) < 1, 1.0))
brow = Y < S(.135) + .55 * (np.abs(X) - .285)                                                                  # the brow: a straight slanted edge over each socket (a scowl, never two round holes)
holes = holes * np.where(Y > S(-.08), G(brow, 1.0), 1)
BA, BY = 31, -.74
def bone3(t):
    t = math.radians(t); x = X * math.cos(t) + (Y - BY) * math.sin(t); y = -X * math.sin(t) + (Y - BY) * math.cos(t); rad = .085 + .05 * np.clip(np.abs(x) - .45, 0, 1) ** 1.5
    sh = np.sqrt(np.clip(rad ** 2 - y ** 2, 0, 1)) * (np.abs(x) < 1.0) * 1.5; kn = [.21 * np.sqrt(np.clip(1 - ((x - p) / .17) ** 2 - ((y - q) / .135) ** 2, 0, 1)) for p in (-1.06, 1.06) for q in (-.105, .105)]
    return smax(sh, *kn, k=30)
b1, b2 = bone3(BA), bone3(-BA); m1, m2 = [G(q > .03, 1.2) for q in (b1, b2)]
bones = np.maximum(b1, b2 * .88) * .62; mb = np.maximum(m1, m2)
mb = mb * (1 - np.clip(G(ms > .3, 1.2) * 0 + (outside(ms) < .045) * (ms < .5), 0, 1))                          # a hair of dark between jaw and bones
m = np.maximum(ms, mb) * (1 - holes); h = np.where(ms > .5, h, bones)
OUTS['skull'] = finish('skull', m, h, grain=.002)

# ---- 4 SATURN: the globe, the ring tipped steep (a portrait key), THE GAP INSIDE THE RING CUT THROUGH
t = math.radians(38); x = X * math.cos(t) + Y * math.sin(t); y = -X * math.sin(t) + Y * math.cos(t); pr = .70; TILT = .30
sp = (x ** 2 + y ** 2) < pr ** 2; z = np.sqrt(np.clip(pr ** 2 - x * x - y * y, 0, 1)); lat = y * .95 + z * .28
q = np.sqrt(x ** 2 + (y / TILT) ** 2); ring = (q > .90) & (q < 1.32); front = y < 0
vis = ring & (front | ~sp)                                                                                   # the ring where it is seen: in front, or beside the globe
globe = .62 * z / pr + .10
globe -= .035 * (np.sin(lat * 19 + .6) > .55) * (z > .12) + .025 * (np.sin(lat * 41) > .8) * (z > .12)          # the cloud bands, cut as steps
near = np.clip(-y / (TILT * np.maximum(q, .01)), -1, 1)                                                       # -1 = the far side ... +1 = nearest us
hr = .15 + .30 * np.clip(near, 0, 1) + .03 * np.sin(q * 60)                                                   # the ring: low behind, lifted over the globe in front
hr -= .07 * np.exp(-((q - 1.12) / .020) ** 2)                                                                 # the division in it: a groove
h = np.where(vis, np.maximum(hr, np.where(sp & front, globe * .0 + hr, 0)), globe * sp)
m = G(sp | vis, 1.1)
OUTS['saturn'] = finish('saturn', m, h, grain=.002)

# ---- 5 THE EYE IN THE PYRAMID: courses of block, the lid raised, THE EYE CUT THROUGH with its iris left standing
T = Polygon([(0, 1.38), (-1.10, -.95), (1.10, -.95)]).buffer(.03); m = rast(T)
h = .20 * np.clip(inside(m) / .10, 0, 1)
rows = [-.56, -.17, .22, .61, 1.0]; ed = [-9] + rows + [9]
for yy in rows: h -= .08 * np.exp(-((Y - yy) / .016) ** 2)
for i in range(len(ed) - 1):
    inr = (Y > ed[i]) & (Y < ed[i + 1])
    for xx in (np.arange(-6, 7) * .44 + (i % 2) * .22): h -= .08 * np.exp(-((X - xx) / .014) ** 2) * inr
EY = -.20
lens = translate(Point(0, -.42).buffer(.72, quad_segs=32).intersection(Point(0, .42).buffer(.72, quad_segs=32)), 0, EY); lid = rast(lens)
od = outside(lid); disc = pit(0, EY, .74, .50, 0, .04)
h = h * (1 - disc) + disc * .10                                                                               # the smooth field the eye sits in
h += .20 * np.exp(-((od - .045) / .04) ** 2) * (lid < .5)                                                     # the lid: a raised rim round the cut
iris = G(np.hypot(X, Y - EY) < .20, 1.0); pupil = G(np.hypot(X, Y - EY) < .075, 1.0)
m = m * (1 - lid) + iris * (1 - pupil)
h = np.where(iris > .5, .16 + .10 * np.sqrt(np.clip(1 - (np.hypot(X, Y - EY) / .20) ** 2, 0, 1)), h)
for k in range(3): h += .05 * np.exp(-((od - .13 - k * .07) / .012) ** 2) * (lid < .5) * (Y > EY + .1) * disc * 0     # (lashes: tried, too fine at phone size)
OUTS['pyramid'] = finish('pyramid', m, h, grain=.003)

# ---- the check sheet: each height lit from the upper left, and each mask as it will stand BLACK on its blaze
def lit(h, m):
    gy, gx = np.gradient(G(h, 1.2) / PX); N = np.dstack([-gx, gy, np.ones_like(h)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
    L = np.array([-.55, .62, .45]); L /= np.linalg.norm(L); return np.clip(.10 + .95 * np.clip(N @ L, 0, 1), 0, 1) * (m > .5)
order = [k for k, _ in C.KEYS]
top = np.hstack([lit(*OUTS[k]) for k in order]); bot = np.hstack([1 - (OUTS[k][1] > .5) * 1.0 for k in order])
cv2.imwrite(C.SYM + '/sheet.png', (cv2.resize(np.vstack([top, bot]), (6 * 360, 2 * 360), interpolation=cv2.INTER_AREA) * 255).astype(np.uint8))
print('   sheet.png')
