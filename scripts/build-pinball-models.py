#!/usr/bin/env python3
"""PINBALL, P3 — THE PACKER (docs/pinball.md): the owner's flying saucer → one small file.

    python -P -E scripts/build-pinball-models.py [--dest=<folder>] [--dump=<folder for the three pictures as PNG>]

  ship.glb (Meshy, 114 MB: 30,000 triangles, pictures of 8192 + 4096 + 4096)  → assets/pinball/ship.glb

A SAUCER IS A TURNED BODY, so it is not thinned out: it is turned again. Its outline is measured on the model (a smooth curve a section), 96 steps round the axis,
every normal from the curve itself: a highlight runs clean round the steel. The 24 lamps are made new in their measured places: an opening in the band, a steel
collar, a gap, a domed glass. Then the model's own pictures are laid onto the new skin (every triangle of the model drawn into "angle × place on the outline").
The cockpit's torn floor is not taken over: a plain dark disc at the same height.

THE SPACE   y up, the axis = x 0 z 0, the outer radius = 1, y 0 = the rim's widest line. An angle = atan2(z, x).
A CORNER    POSITION int16 × 4 (× the node's scale) · NORMAL int8 × 4 · TANGENT int8 × 4 (w = -1 everywhere) · TEXCOORD_0 uint16 × 2 (/ 65535)
            A normal's three bytes are NOT always 127 long (118 to 127): of all lengths the one whose DIRECTION is nearest is taken, so normalise it in the shader.
THE PICTURES  0 colour 1024 (sRGB) · 1 normal 512 (x = round the axis, y = along the outline = down the picture: three.js, flipY false, normalScale 1, 1)
              2 orm 512: RED = this is lamp glass (no shade is stored) · GREEN = roughness · BLUE = metal
              u runs once round the ship and repeats: wrapS = REPEAT. The lamps share one round patch in the lowest eighth.
Source: Downloads/NEON/art-src/pinball, or where it was delivered (never in git). DETERMINISTIC: the same source = the same bytes. About 35 seconds.
"""
import sys, os, io, json, math, struct
import numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--')); sys.argv = sys.argv[:1]
import importlib.util as _ilu
def _module(name, file):
    s = _ilu.spec_from_file_location(name, os.path.join(HERE, file)); m = _ilu.module_from_spec(s); s.loader.exec_module(m); return m
art_src = _module('art_src', 'art_src.py')
SRC = art_src.source_dir('pinball', r'C:\Users\benja\Downloads\grok\pinball\models')
OUT = os.path.abspath(OPT.get('dest', os.path.join(ROOT, 'assets', 'pinball')))
Image.MAX_IMAGE_PIXELS = None   # (the owner's own 8192 picture)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
f4 = lambda x: float(f'{x:.6g}')

# ---------------------------------------------------------------- THE NUMBERS (in the model's own measure; the file divides them by RIM)
AXIS = (-0.00032571, -0.00011351)     # x, z of the axis: a circle laid through the outer edge
RIM, WIDEST = 0.9503, 0.045           # the outer radius and the height of its widest line
AROUND, LAMPS = 96, 24                # steps round the ship · lamps (the middle of lamp k is at (k + 0.5) × 15 degrees)
LAMP_A, LAMP_B, LAMP_H = 0.0625, 0.0575, 0.0333   # a lamp's half width, half height, how far its dome stands out
COLLAR = 0.0115                       # the steel collar round a lamp, measured outward from the glass
SIDE = 6                              # steps up the side of a lamp's field
TEX, BODY, PATCH = 1024, 880, 128     # the colour picture · the rows the turned skin takes · the lamps' patch
DARK = (20, 23, 27)                   # the cockpit's plain floor


# ---------------------------------------------------------------- the model in
def read_source():
    b = open(art_src.need(os.path.join(SRC, 'ship.glb')), 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); bn = memoryview(b)[28 + jl:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        return np.frombuffer(bn, {5126: np.float32, 5125: np.uint32}[a['componentType']], a['count'] * n, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)
    def pic(i): v = j['bufferViews'][j['images'][i]['bufferView']]; return np.asarray(Image.open(io.BytesIO(bn[v['byteOffset']:v['byteOffset'] + v['byteLength']])).convert('RGB'))
    pr = j['meshes'][0]['primitives'][0]; A = pr['attributes']; P = acc(A['POSITION']).astype(float) - [AXIS[0], 0, AXIS[1]]
    return dict(P=P, N=acc(A['NORMAL']).astype(float), T=acc(A['TANGENT']).astype(float), UV=acc(A['TEXCOORD_0']).astype(float), F=acc(pr['indices']).reshape(-1, 3).astype(np.int64), colour=pic(0), normal=pic(1), orm=pic(2))


# ---------------------------------------------------------------- THE OUTLINE: from the middle of the underside, out, up, over the top, into the cockpit
def through(pts, n=240):
    """a smooth curve through points (centripetal Catmull-Rom), then even steps along it"""
    p = np.array(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]; t = np.concatenate([[0], np.cumsum(np.sqrt(np.linalg.norm(np.diff(p[i - 1:i + 3], axis=0), axis=1)))]); x = np.linspace(t[1], t[2], 60, endpoint=i == len(p) - 3)[:, None]
        L = lambda u, v, s, e: (u * (e - x) + v * (x - s)) / (e - s)
        A1, A2, A3 = L(a, b, t[0], t[1]), L(b, c, t[1], t[2]), L(c, d, t[2], t[3]); B1, B2 = L(A1, A2, t[0], t[2]), L(A2, A3, t[1], t[3]); out.append(L(B1, B2, t[1], t[2]))
    return even(np.vstack(out), n)


def even(p, n=240):
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); x = np.linspace(0, s[-1], n); return np.stack([np.interp(x, s, p[:, k]) for k in range(2)], 1)


def outline(S):
    """→ [(name, curve, rings: shares of its length, rows of the picture)]. Each long face is a polynomial through the model's own corners; the rounded edges are read off it by hand"""
    V = S['P'][S['F']]; u = np.array([[1 / 3, 1 / 3, 1 / 3], [.7, .15, .15], [.15, .7, .15], [.15, .15, .7]]); Q = np.einsum('ka,fac->fkc', u, V).reshape(-1, 3); r, y = np.hypot(Q[:, 0], Q[:, 2]), Q[:, 1]
    w = np.repeat(np.linalg.norm(np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]), axis=1), 4)
    def fit(x, v, on, deg):
        on = on.copy()
        for _ in range(6): k = np.polyfit(x[on], v[on], deg, w=np.sqrt(w[on])); e = np.abs(np.polyval(k, x) - v); on &= e < max(3 * np.sqrt(np.average(e[on] ** 2, weights=w[on])), 0.0006)
        return lambda q: np.polyval(k, q)
    hull = fit(y, r, (y > -.246) & (y < .004) & (r > .70), 3); slope = fit(r, y, (r > .608) & (r < .780) & (y > .17), 4)
    lamp = np.abs((np.degrees(np.arctan2(Q[:, 2], Q[:, 0])) % 15) - 7.5) < 5.2; band = fit(r, y, (r > .797) & (r < .912) & (y > .06) & ~lamp, 2)
    hy = np.linspace(-.2475, .008, 200); H = np.stack([hull(hy), hy], 1); br = np.linspace(.914, .7935, 200); B = np.stack([br, band(br)], 1); sr = np.linspace(.7835, .6045, 200); T = np.stack([sr, slope(sr)], 1)
    line = lambda *p: np.array(p, float); dip = lambda a, m, b: [('groove', line(a, m), [0, 1], 5), ('groove', line(m, b), [0, 1], 5)]
    rim = through([(.9415, .0190), (.9450, .0255), (.9478, .0335), (.9497, .0400), (.9503, .0450), (.9497, .0500), (.9472, .0548), (.9430, .0588), (.9370, .0622), (.9250, .0672)])
    lip = through([(.5975, .2515), (.5880, .2526), (.5760, .2534), (.5660, .2528), (.5590, .2492), (.5552, .2420), (.5545, .2330), (.5545, .2180)])
    bowl = through([(.5545, .2180), (.5660, .2060), (.5880, .1850), (.6050, .1560), (.6130, .1200), (.6110, .0730), (.5970, .0280), (.5650, -.0310), (.5260, -.0700), (.4900, -.0870), (.4500, -.0935)])
    edge = through([(.7040, -.2557), (.7100, -.2553), (.7145, -.2528), tuple(H[0])])
    return [('under', line((0, -.2557), (.7040, -.2557)), [0, 1], 24), ('edge', edge, [0, 1], 8), ('hull', even(H), [0, .2, .4, .6, .8, 1], 170), *dip(H[-1], (.9335, .0135), rim[0]),
            ('rim', rim, [0, .24, .40, .55, .72, 1], 116), *dip(rim[-1], (.9193, .0615), B[0]), ('band', even(B), [0, 1], 160), *dip(B[-1], (.7880, .1705), T[0]), ('slope', even(T), [0, .2, .4, .6, .8, 1], 226),
            *dip(T[-1], (.6010, .2450), lip[0]), ('lip', lip, [0, .38, .55, .72, 1], 76), ('bowl', bowl, [0, .2, .42, .66, 1], 56), ('floor', line(bowl[-1], (0, -.0935)), [0, 1], 4)]


# ---------------------------------------------------------------- THE NEW SKIN
class Skin:
    def __init__(self): self.P, self.N, self.T, self.UV, self.F = [], [], [], [], []
    def add(self, P, N, T, UV): self.P.append(P); self.N.append(N); self.T.append(T); self.UV.append(UV); return sum(len(p) for p in self.P) - len(P)
    def strip(self, a, b, n):
        """two rows of n + 1 corners, a below b on the outline → 2 n triangles, their fronts outward"""
        k = np.arange(n); self.F += [np.stack([a + k, b + k, a + k + 1], 1), np.stack([a + k + 1, b + k, b + k + 1], 1)]
    def done(self): return dict(P=np.vstack(self.P), N=unit(np.vstack(self.N)), T=unit(np.vstack(self.T)), UV=np.vstack(self.UV), F=np.vstack(self.F))


def turn(c, th): """a curve's points (r, y) at angles"""; return np.stack([c[..., 0] * np.cos(th), np.broadcast_to(c[..., 1], np.shape(c[..., 0] * np.cos(th))), c[..., 0] * np.sin(th)], -1)
def out_of(c): d = np.gradient(c, axis=0); return unit(np.stack([d[:, 1], -d[:, 0]], 1))
def at(c, t): x = t * (len(c) - 1); return np.stack([np.interp(x, np.arange(len(c)), c[:, k]) for k in range(c.shape[1])], -1)
def round_dir(th): return np.stack([-np.sin(th), np.zeros_like(th), np.cos(th)], -1)


PATCH_MID = np.array([PATCH / 2, TEX - PATCH / 2])   # the lamps' patch: its middle in the picture, its radius in texels
PATCH_R = PATCH / 2 - 3
R_GLASS, R_GAP, R_CREST = .74, .81, .90              # the patch outward: the dome, the gap, the collar's crest, its foot (1)


def build(secs):
    K = Skin(); th = np.arange(AROUND + 1) * 2 * np.pi / AROUND; row = 0; rows = {}
    for name, c, rings, h in secs:
        n = out_of(c) if len(c) > 2 else np.repeat(out_of(np.array([c[0], (c[0] + c[1]) / 2, c[1]]))[:1], len(c), 0); ring = []
        for t in rings:
            if name == 'band': break
            p, m = at(c, t), at(n, t); ring.append(K.add(turn(np.tile(p, (len(th), 1)), th), turn(np.tile(m, (len(th), 1)), th), round_dir(th), np.stack([th / (2 * np.pi), np.full(len(th), (row + t * h) / TEX)], 1)))
        for a, b in zip(ring, ring[1:]): K.strip(a, b, AROUND)
        if name == 'floor': K.UV[-2][:] = K.UV[-1][:] = (.6, .94)   # (one plain colour, far from the lamps' patch)
        rows[name if name != 'groove' else f'groove{row}'] = (row, row + h);
        if name == 'band': lamps = band(K, c, n, row, h)
        row += h
    assert row == BODY, row; M = K.done()
    # (the two flat discs end in one point: their empty triangles go)
    a = np.linalg.norm(np.cross(M['P'][M['F'][:, 1]] - M['P'][M['F'][:, 0]], M['P'][M['F'][:, 2]] - M['P'][M['F'][:, 0]]), axis=1); M['F'] = M['F'][a > 1e-9]
    return M, rows, lamps


def band(K, c, n, row, h):
    """the lamps' band: 24 fields, each with an opening; the collar, the gap and the dome in it"""
    L = np.linalg.norm(np.diff(c, axis=0), axis=1).sum(); mid = .5; lamps = []; per = AROUND // LAMPS; m = 2 * (per + SIDE)
    rc, yc = at(c, mid); nc = at(n, mid); d = 2 * np.pi / LAMPS
    def surface(k, x, y):   # x round the axis, y up the slope (both lengths, from the lamp's middle) → place, normal, uv on the turned band
        t = mid + y / L; a = (k + .5) * d + x / rc; return turn(at(c, t), a), turn(unit(at(n, t)), a), np.stack([a / (2 * np.pi), (row + t * h) / TEX], -1), a
    X = np.linspace(-.5, .5, per + 1) * d * rc; Y = np.linspace(-.5, .5, SIDE + 1) * L
    edge = np.array([(x, Y[0]) for x in X[:-1]] + [(X[-1], y) for y in Y[:-1]] + [(x, Y[-1]) for x in X[:0:-1]] + [(X[0], y) for y in Y[:0:-1]])   # the field's border, counted like the angle
    phi = np.unwrap(np.arctan2(edge[:, 1] / LAMP_B, edge[:, 0] / LAMP_A)); phi = .35 * phi + .65 * (phi.mean() - math.pi + (np.arange(m) + .5) * 2 * math.pi / m); cs, sn = np.cos(phi), np.sin(phi)
    dome = lambda q: LAMP_H * np.sqrt(1 - .87 * q * q)
    slope = lambda q: LAMP_H * .87 * q / np.sqrt(1 - .87 * q * q)
    # a ring of the lamp: outward of the glass by e (or the share q of it), height, the normal's lean outward (sine), the patch's radius
    RINGS = [(COLLAR, 0, .80, 1), (COLLAR * .52, .0062, .05, R_CREST), (.0018, -.0035, 0, R_GAP), (0, dome(1), None, R_GLASS)]
    for k in range(LAMPS):
        P, N, UV, a = surface(k, edge[:, 0], edge[:, 1]); i0 = K.add(P, N, round_dir(a), UV); ex, ey = (LAMP_A + COLLAR) * cs, (LAMP_B + COLLAR) * sn; P, N, UV, a = surface(k, ex, ey); i1 = K.add(P, N, round_dir(a), UV)
        ring = lambda a0, b0: [K.F.append(np.array([[a0 + i, a0 + (i + 1) % m, b0 + i] for i in range(m)] + [[a0 + (i + 1) % m, b0 + (i + 1) % m, b0 + i] for i in range(m)])[:, ::-1])]
        ring(i0, i1); last = None; am = (k + .5) * d; E = round_dir(np.array(am)); W = turn(np.array([nc[1] * -1, nc[0]]), np.array(am)) ; C0 = turn(np.array([rc, yc]), np.array(am)); ND = turn(nc, np.array(am))
        def put(x, y, hh, lean, q, R, uvr):
            P, n0, _, a = surface(k, x, y); o = unit(np.stack([x / LAMP_A ** 2, y / LAMP_B ** 2], 1) + 1e-12); o3 = o[:, :1] * E + o[:, 1:] * W
            if lean is None: s = slope(q) / np.hypot(LAMP_A * np.cos(uvr), LAMP_B * np.sin(uvr)); N = n0 + o3 * s[:, None]
            else: N = n0 * math.sqrt(1 - lean * lean) + o3 * lean
            uv = (PATCH_MID + PATCH_R * R * np.stack([np.cos(uvr), np.sin(uvr)], 1)) / TEX; return K.add(P + n0 * hh, N, np.tile(E, (len(x), 1)), uv)
        for e, hh, lean, R in RINGS:
            i = put((LAMP_A + e) * cs, (LAMP_B + e) * sn, hh, lean, 1, R, phi)
            if last is not None: ring(last, i)
            last = i
        for q in (.80, .46):
            i = put(LAMP_A * q * cs, LAMP_B * q * sn, dome(q), None, q, R_GLASS * q, phi); ring(last, i); last = i
        i = put(np.zeros(1), np.zeros(1), LAMP_H, 0.0, 0, 0, np.zeros(1)); K.F.append(np.array([[i, last + (j + 1) % m, last + j] for j in range(m)]))
        lamps.append([*(C0 + ND * LAMP_H), *ND])
    return np.array(lamps)


# ---------------------------------------------------------------- THE PICTURES: every triangle of the model drawn into angle × outline
def unroll(S, secs, W, over):
    """→ for each texel (rows BODY × over, W wide) the model's colour, orm and the normal in the new skin's own frame; `have` = something was there"""
    H = BODY * over; C, NN, VV, SEC = [], [], [], []; row = 0
    for k, (name, c, rings, h) in enumerate(secs):
        n = out_of(c) if len(c) > 2 else None
        if n is None: c = even(c, 60); n = out_of(c)
        C.append(c); NN.append(n); VV.append((row + np.linspace(0, 1, len(c)) * h) / BODY); SEC += [k] * len(c); row += h
    C, NN, VV = np.vstack(C), np.vstack(NN), np.concatenate(VV); P, F = S['P'], S['F']; r = np.hypot(P[:, 0], P[:, 2]); A = np.arctan2(P[:, 2], P[:, 0]); RY = np.stack([r, P[:, 1]], 1)
    V = P[F]; fn = unit(np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0])); mid = V.mean(1); ma = np.arctan2(mid[:, 2], mid[:, 0]); fr = np.stack([fn[:, 0] * np.cos(ma) + fn[:, 2] * np.sin(ma), fn[:, 1]], 1)
    val = np.zeros((H, W, 3)); orm = np.zeros((H, W, 3)); nrm = np.zeros((H, W, 3)); near = np.full((H, W), 1e9)
    TC, TO, TN = S['colour'], S['orm'], S['normal']
    def look(T, u, v):
        h, w = T.shape[:2]; x = np.clip(u * w - .5, 0, w - 1.001); y = np.clip(v * h - .5, 0, h - 1.001); i, j = y.astype(int), x.astype(int); a, b = (y - i)[:, None], (x - j)[:, None]
        return (T[i, j] * (1 - b) + T[i, j + 1] * b) * (1 - a) + (T[i + 1, j] * (1 - b) + T[i + 1, j + 1] * b) * a
    for f in range(len(F)):
        # where on the outline: the nearest place of it that faces the same way, for the triangle's middle; its corners near that place
        m = RY[F[f]].mean(0); d = np.hypot(*(C - m).T); d = np.where(NN @ fr[f] > .55, d, 9); b = int(d.argmin())
        if d[b] > .012: continue
        nearby = np.abs(VV - VV[b]) < .09; vs, ds = [], []
        for c in range(3):
            e = np.where(nearby, np.hypot(*(C - RY[F[f, c]]).T), 9); q = int(e.argmin()); tq = unit(np.array([-NN[q][1], NN[q][0]])); o = float((RY[F[f, c]] - C[q]) @ tq); q2 = min(max(q + (1 if o > 0 else -1), 0), len(C) - 1); g = np.linalg.norm(C[q2] - C[q]); vs.append(VV[q] + (VV[q2] - VV[q]) * min(abs(o) / g, 1) if g > 1e-9 else VV[q]); ds.append(e[q])
        a = A[F[f]].copy(); a = a[0] + (a - a[0] + np.pi) % (2 * np.pi) - np.pi
        if r[F[f]].min() < .02: continue
        x = a / (2 * np.pi) * W; y = np.array(vs) * H; x0, x1 = int(np.floor(x.min())), int(np.ceil(x.max())); y0, y1 = max(int(np.floor(y.min())), 0), min(int(np.ceil(y.max())), H - 1)
        if x1 <= x0 or y1 <= y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); D = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
        if abs(D) < 1e-9: continue
        w1 = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / D; w2 = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / D; w0 = 1 - w1 - w2; on = (w0 > -.02) & (w1 > -.02) & (w2 > -.02)
        if not on.any(): continue
        yy, xx = np.nonzero(on); iy = yy + y0; ix = (xx + x0) % W; B = np.stack([w0[on], w1[on], w2[on]], 1); dist = d[b] + np.abs(B - np.clip(B, 0, 1)).sum(1); ok = dist < near[iy, ix] - 1e-6; iy, ix, B = iy[ok], ix[ok], B[ok]
        if not len(iy): continue
        near[iy, ix] = dist[ok]; uv = B @ S['UV'][F[f]]; val[iy, ix] = look(TC, uv[:, 0], uv[:, 1]); orm[iy, ix] = look(TO, uv[:, 0], uv[:, 1])
        t = look(TN, uv[:, 0], uv[:, 1]) / 127.5 - 1; n = unit(B @ S['N'][F[f]]); tg = B @ S['T'][F[f]][:, :3]; bt = np.cross(n, tg) * S['T'][F[f, 0], 3]; n = unit(tg * t[:, :1] + bt * t[:, 1:2] + n * t[:, 2:]); an = (ix + .5) / W * 2 * np.pi
        v = (iy + .5) / H; n2 = np.stack([np.interp(v, VV, NN[:, 0]), np.interp(v, VV, NN[:, 1])], 1); n2 = unit(n2); rad = n[:, 0] * np.cos(an) + n[:, 2] * np.sin(an)
        nrm[iy, ix] = np.stack([-n[:, 0] * np.sin(an) + n[:, 2] * np.cos(an), rad * -n2[:, 1] + n[:, 1] * n2[:, 0], rad * n2[:, 0] + n[:, 1] * n2[:, 1]], 1)
    return val, orm, nrm, near < 1e8


def blur(A, sx, sy):
    """gauss: wraps round the ship, stops at the top and the bottom"""
    for ax, s in ((1, sx), (0, sy)):
        if s <= 0: continue
        R = int(math.ceil(3 * s)); k = np.exp(-.5 * (np.arange(-R, R + 1) / s) ** 2); k /= k.sum(); B = np.pad(A, [(R, R) if i == ax else (0, 0) for i in range(A.ndim)], mode='wrap' if ax == 1 else 'edge')
        A = sum(k[i] * np.take(B, np.arange(i, i + A.shape[ax]), axis=ax) for i in range(2 * R + 1))
    return A


def pictures(S, secs, rows):
    over = 4; W = 2 * TEX; val, orm, nrm, have = unroll(S, secs, W, over); green = (val[..., 1] - val[..., 0] > 22) & (val[..., 1] - val[..., 2] > 22)
    # steel only: no lamp, nothing of a lamp's own opening; holes are closed from their neighbours round the ship
    L = np.linalg.norm(np.diff(dict((s[0], s[1]) for s in secs)['band'], axis=0), axis=1).sum(); b0, b1 = rows['band']; yy = ((np.arange(BODY * over) + .5) / over - b0) / (b1 - b0) * L - L / 2; aa = ((np.arange(W) + .5) / W * 2 * np.pi) % (2 * np.pi / LAMPS) - np.pi / LAMPS
    x = aa * .8537; lampy = (np.hypot(x[None] / (LAMP_A + .016), yy[:, None] / (LAMP_B + .016)) < 1) & (np.abs(yy[:, None]) < L / 2); good = have & ~green & ~lampy
    def boxed(A): w = good[..., None].astype(float); s = (A * w).reshape(BODY, over, TEX, 2, -1).sum((1, 3)); n = w.reshape(BODY, over, TEX, 2, 1).sum((1, 3)); return s, n[..., 0]
    def closed(s, n):
        A = s / np.maximum(n, 1)[..., None]
        for r in range(BODY):
            ok = n[r] > 0
            if ok.all(): continue
            if not ok.any(): A[r] = np.nan; continue
            i = np.nonzero(ok)[0]; xs = np.concatenate([i - TEX, i, i + TEX]); A[r] = np.stack([np.interp(np.arange(TEX), xs, np.tile(A[r, i, k], 3)) for k in range(A.shape[2])], 1)
        bad = np.isnan(A[:, 0, 0]); g = np.nonzero(~bad)[0]
        for r in np.nonzero(bad)[0]: A[r] = A[g[np.abs(g - r).argmin()]]
        return A
    return tuple(closed(*boxed(A)) for A in (val, orm, nrm)) + (have.mean(),)


def finish(col, orm, nrm, rows):
    """→ the three pictures. The steel's own strokes stay, the model's seams and stains are levelled; the grooves, the gaps and the cockpit go dark; the strokes bend the light a little.
    What the model's corners were off a clean turned body is left out (only its fine grain is taken): a wave there would show in every highlight"""
    lum = col.mean(-1); steel = (rows['hull'], rows['band'], rows['slope']); tint = np.mean([col[a:b].reshape(-1, 3).mean(0) / lum[a:b].mean() for a, b in steel], 0)
    level = np.zeros(BODY); D = np.zeros((BODY, TEX)); G = np.zeros((BODY, TEX)); bend = np.zeros((BODY, TEX, 2)); rng = np.random.default_rng(1947)
    long = lambda sx, sy: (lambda a: a / a.std())(blur(rng.standard_normal((BODY, TEX)), sx, sy)); turned = .55 * long(70, .7) + .35 * long(26, .9) + .45 * long(140, 2.2)   # (the lathe's own fine lines, quieter than the model's strokes)
    for name, (a, b) in rows.items():
        if name.startswith('groove') or name == 'floor': continue
        part = lum[a:b]; row = np.median(part, 1); w = min(4, (b - a) // 4); row[:w] = row[w]; row[-w:] = row[-w - 1]; row = blur(row[:, None], 0, 5)[:, 0]; d = part - np.median(part, 1)[:, None]; d -= blur(d, 36, 8); lim = 3 * np.median(np.abs(d)) * 1.48; i = np.arange(b - a) + .5
        level[a:b] = row; calm = np.exp(-(np.gradient(np.median(part, 1)) / 4) ** 2); calm = blur(calm[:, None], 0, 2)[:, 0] * smooth(0, 12, i) * smooth(0, 12, b - a - i); D[a:b] = np.clip(d, -lim, lim) * calm[:, None]; g = orm[a:b, :, 1]; G[a:b] = np.clip(g - np.median(g), -12, 12)
        t = nrm[a:b, :, :2]; t = t - blur(t, 24, 6); lim = 3 * np.median(np.abs(t), (0, 1)) * 1.48; bend[a:b] = np.clip(t, -lim, lim)
    level[:rows['edge'][1]] = level[rows['hull'][0]]; on = level > 0; level = np.interp(np.arange(BODY), np.nonzero(on)[0], level[on]); D[:rows['under'][1]] = 0; D *= 9.0 / D[rows['slope'][0]:rows['slope'][1]].std()
    k = np.ones(BODY); R = np.arange(BODY) + .5; g = sorted(v[0] for n, v in rows.items() if n.startswith('groove'))
    for a in g[::2]: k *= 1 - .74 * np.exp(-((R - a - 5) / 3.4) ** 2)
    a, b = rows['bowl']; deep = smooth(a - 6, b - 14, R); k *= 1 - .74 * deep; fl = smooth(b - 26, b - 3, R)[:, None, None]
    L = (level[:, None] + D + turned * 6.0) * k[:, None]; C = L[..., None] * tint; C = C * (1 - fl) + np.array(DARK, float) * fl
    rough = np.clip(94 + 1.4 * G - .9 * D + 5 * turned + 60 * deep[:, None], 62, 200); O = np.stack([np.zeros_like(rough), rough * (1 - fl[..., 0]) + 176 * fl[..., 0], np.broadcast_to(255 * (1 - fl[..., 0]), rough.shape)], -1)
    h = (D * .6 + turned * 4) / 255; slope = np.gradient(h, axis=0) * 1.5; slope[:rows['under'][1]] *= 0; B = np.stack([bend[..., 0] - np.gradient(h, axis=1) * .5, bend[..., 1] - slope], -1) * np.maximum(1 - deep, .3)[:, None, None]; B *= (k[:, None, None] > .9) * .8 + .2
    # ---- the whole pictures: the turned skin, its last row held below it, the lamps' patch
    full = lambda A, x: np.concatenate([A, np.repeat(A[-1:], TEX - BODY, 0)]) if x is None else np.concatenate([A, np.tile(np.array(x, float), (TEX - BODY, TEX, 1))]); C, O, B = full(C, None), full(O, None), full(B, (0, 0))
    s = 4; y, x = np.mgrid[0:PATCH * s, 0:PATCH * s]; x, y = (x + .5) / s - PATCH / 2, (y + .5) / s - PATCH / 2; q = np.hypot(x, y) / PATCH_R; aa = lambda A: A.reshape(PATCH, s, PATCH, s, -1).mean((1, 3))
    glass = (q < (R_GLASS + R_GAP) / 2).astype(float); collar = smooth(R_GAP + .005, R_GAP + .045, q); green = np.array([69., 136, 5]) * (1.12 - .42 * smooth(.25, 1, q / R_GLASS))[..., None]; st = (level[rows['rim'][0] + 50] * (1 - .25 * smooth(.95, 1, q)))[..., None] * tint
    gap = np.array([14., 17, 15]); inner = green * (1 - smooth(R_GLASS - .005, R_GAP, q))[..., None] + gap * smooth(R_GLASS - .005, R_GAP, q)[..., None]; at_ = (slice(TEX - PATCH, TEX), slice(0, PATCH))
    C[at_] = aa(inner * (1 - collar)[..., None] + st * collar[..., None]); O[at_] = aa(np.stack([255 * glass, 56 * (1 - collar) + 66 * collar, 255 * collar], -1)); B[at_] = 0
    # the steel right round each collar, a little darker (it stands on it)
    a, b = rows['band']; bl = math.hypot(.1205, .104); yy = ((np.arange(a, b) + .5 - a) / (b - a) - .5) * bl; xx = ((np.arange(TEX) + .5) / TEX * 2 * np.pi % (2 * np.pi / LAMPS) - np.pi / LAMPS) * .8537
    q = np.hypot(xx[None] / (LAMP_A + COLLAR), yy[:, None] / (LAMP_B + COLLAR)); C[a:b] *= (1 - .45 * (1 - smooth(1.0, 1.28, q)))[..., None]
    half = lambda A: A.reshape(TEX // 2, 2, TEX // 2, 2, -1).mean((1, 3)); B = half(B); N = np.concatenate([B, np.sqrt(np.maximum(1 - (B ** 2).sum(-1, keepdims=True), 0))], -1) * 127.5 + 127.5
    O = half(O); O[..., 0] = np.where(O[..., 0] < 4, 0, O[..., 0]); O[..., 1] = np.round(O[..., 1] / 3) * 3   # (kept without loss: a trace of red anywhere else would glow with the lamps)
    return C, N, O


# ---------------------------------------------------------------- the file out
def webp(a, **k): b = io.BytesIO(); Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).save(b, 'WEBP', method=6, **k); return b.getvalue()


def near_bytes(N):
    """a direction as three signed bytes: of every length from 118 to 127 the one that points nearest"""
    best = np.zeros((len(N), 3), np.int8); err = np.full(len(N), 9.0)
    for s in np.arange(118, 127.01, .25): q = np.clip(np.round(N * s), -127, 127); e = 1 - (unit(q) * N).sum(1); on = e < err - 1e-12; best[on] = q[on]; err[on] = e[on]
    print(f'  normals: off by {np.degrees(np.sqrt(2 * err.clip(0))).mean():.3f} degrees on average, {np.degrees(np.sqrt(2 * err.max())):.3f} at most'); return best


def write(path, M, extras, images):
    out = bytearray(); views, accs = [], []
    def view(d, target=None, stride=None):
        out.extend(b'\0' * (-len(out) % 4)); v = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(d)}
        if target: v['target'] = target
        if stride: v['byteStride'] = stride
        out.extend(d); views.append(v); return len(views) - 1
    def acc(a, kind, ctype, typ, stride, norm=False, **k): accs.append({'bufferView': view(a.tobytes(), kind, stride), 'componentType': ctype, 'count': len(a), 'type': typ, **({'normalized': True} if norm else {}), **k}); return len(accs) - 1
    n = len(M['P']); assert n < 65536; s = float(np.abs(M['P']).max()) / 32767; q = np.zeros((n, 4), np.int16); q[:, :3] = np.round(M['P'] / s); nb = np.zeros((n, 4), np.int8); nb[:, :3] = near_bytes(M['N']); tb = np.full((n, 4), -127, np.int8); tb[:, :3] = np.round(M['T'] * 127)
    A = {'POSITION': acc(q, 34962, 5122, 'VEC3', 8, min=[int(x) for x in q[:, :3].min(0)], max=[int(x) for x in q[:, :3].max(0)]), 'NORMAL': acc(nb, 34962, 5120, 'VEC3', 4, True), 'TANGENT': acc(tb, 34962, 5120, 'VEC4', 4, True), 'TEXCOORD_0': acc(np.round(M['UV'] * 65535).astype(np.uint16), 34962, 5123, 'VEC2', 4, True)}
    I = M['F'].astype(np.uint16).reshape(-1); ind = acc(I, 34963, 5123, 'SCALAR', None)
    j = {'asset': {'version': '2.0', 'generator': 'NEON SPEAKEASY scripts/build-pinball-models.py', 'copyright': 'Ship model: Meshy'}, 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0]}],
         'nodes': [{'name': 'ship', 'mesh': 0, 'scale': [f4(s)] * 3}], 'meshes': [{'name': 'ship', 'primitives': [{'attributes': A, 'indices': ind, 'material': 0}]}], 'samplers': [{'wrapS': 10497, 'wrapT': 33071, 'magFilter': 9729, 'minFilter': 9987}],
         'images': [{'name': k, 'bufferView': view(d), 'mimeType': 'image/webp'} for k, d in images], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(3)],
         'materials': [{'name': 'ship', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2}}, 'normalTexture': {'index': 1}}], 'extras': extras}
    j.update(accessors=accs, bufferViews=views, buffers=[{'byteLength': len(out) + -len(out) % 4}]); js = json.dumps(j, separators=(',', ':'), sort_keys=True).encode(); js += b' ' * (-len(js) % 4); out.extend(b'\0' * (-len(out) % 4))
    os.makedirs(os.path.dirname(path), exist_ok=True); tmp = path + '.part'
    with open(tmp, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(out), b'BIN\0') + bytes(out))
    os.replace(tmp, path); print(f"{path}: {os.path.getsize(path) / 1024:.0f} KB · {len(M['F'])} triangles, {n} corners · " + ' · '.join(f'{k} {len(d) / 1024:.0f} KB' for k, d in images))


def main():
    S = read_source(); secs = outline(S); M, rows, lamps = build(secs); col, orm, nrm, have = pictures(S, secs, rows); print(f'  the model covers {have * 100:.0f} % of the new skin'); C, N, O = finish(col, orm, nrm, rows)
    if 'dump' in OPT:
        for k, a in (('colour', C), ('normal', N), ('orm', O)): Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).save(os.path.join(OPT['dump'], k + '.png'))
    M['P'] = (M['P'] - [0, WIDEST, 0]) / RIM; L = lamps.copy(); L[:, :3] = (L[:, :3] - [0, WIDEST, 0]) / RIM; c = dict((n, c) for n, c, _, _ in secs); up = lambda y: f4((y - WIDEST) / RIM)
    X = {'lamps': [[round(float(v), 5) for v in l] for l in L], 'lampSize': [f4(LAMP_A / RIM), f4(LAMP_B / RIM)], 'rim': 1, 'top': up(c['lip'][:, 1].max()), 'seat': [f4(c['lip'][-1, 0] / RIM), up(c['floor'][0, 1])], 'floor': f4(c['floor'][0, 0] / RIM), 'bottom': up(c['under'][0, 1])}
    write(os.path.join(OUT, 'ship.glb'), M, X, [('colour', webp(C, quality=92)), ('normal', webp(N, quality=98)), ('orm', webp(O, lossless=True))]); print('  extras: ' + json.dumps({k: v if k != 'lamps' else v[:2] for k, v in X.items()}))


if __name__ == '__main__': main()
