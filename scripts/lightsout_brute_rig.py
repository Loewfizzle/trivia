"""LIGHTS OUT P8 — THE BRUTE's OWN RIG (docs/lightsout.md "THE BRUTE's RIG"): built in code from THE MESH AS MADE (bosses/models/brute.glb); nothing of the
delivery's auto-rig, none of its clips. scripts/build-lightsout-assets.py calls build(ctx) (the CAST row's `rig`).

 1 THE CRACKS    every border vertex welded to the one across its slit, every T-junction put into the edge it lies on: the skin is closed
 2 THE PIECES    a name a face: grown from a seed on each plate over the mesh's own faces, stopped by the valleys between the plates + by a change of colour
 3 THE SKIN      a plate = one bone, whole. Only the undersuit + the neck blend (the head, the bare arms, the knee caps: whole too, cut free + plugged) (harmonic: the smooth in-between of the plates they touch)
 4 THE NORMALS   by position, area-weighted, split at a crease; the head, the bare skin + the cloth never split
 5 THE POSES     numbers in a square frame (he was made turned 20 deg to his right); two-bone legs from the balls of the feet; every clip is code
"""
import math
import numpy as np


# ---------------------------------------------------------------- 1. THE CRACKS (every one a hairline slit the delivery left unwelded, <= 4 mm)
WIDE = 0.03
SEAL = 0.0045   # m: how far a border vertex may lie from the edge / the vertex across its slit


def positions(P):
    _, first, inv = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    return P[first].copy(), inv


def border(T):
    """the open edges (directed as their face runs): {(a, b): face}"""
    E = {}
    for fi, t in enumerate(T):
        for k in range(3): E.setdefault((t[k], t[(k + 1) % 3]), fi)
    return {e: f for e, f in E.items() if (e[1], e[0]) not in E}


def seal(P, UV, F):
    """weld what lies together across a slit, insert the T-junctions' vertices in the edge they lie on → P, UV, F, the report"""
    X, inv = positions(P)
    X = [x for x in X]
    cu = [tuple(u) for u in UV]                                                # a wedge's UV
    cp = [int(i) for i in inv]                                                 # a wedge's position
    F = [tuple(int(c) for c in f) for f in F]
    tri = lambda: [tuple(cp[c] for c in f) for f in F]
    n0 = len(border(tri())); welded = split = moved = 0; worst = 0.0
    wide = 0
    for _ in range(24):
        tol = SEAL if not wide else WIDE
        T = tri(); B = border(T); changed = False
        # the borders' own components: a slit is only ever closed onto itself
        par = {}
        def fd(a):
            while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
            return a
        for a, b in B: par[fd(max(a, b))] = fd(min(a, b))
        nb = {}
        for t in T:
            for k in range(3): nb.setdefault(t[k], set()).update((t[(k + 1) % 3], t[(k + 2) % 3]))
        bv = sorted({v for e in B for v in e})
        to = {}
        for i, a in enumerate(bv):
            for b in bv[i + 1:]:
                if a in to or b in to or b in nb[a] or fd(a) != fd(b): continue
                d = float(np.linalg.norm(X[a] - X[b]))
                if d <= SEAL: to[b] = a; worst = max(worst, d)
        if to:
            for b, a in to.items(): X[a] = (X[a] + X[b]) / 2
            cp = [to.get(c, c) for c in cp]; welded += len(to); changed = True
            F = [f for f in F if len({cp[c] for c in f}) == 3]
            continue
        # one split a face a round
        done = set(); add = []; run = {(t[k], t[(k + 1) % 3]) for t in T for k in range(3)}   # (every directed edge once: never a third face on an edge)
        for (a, b), fi in sorted(B.items()):
            if fi in done: continue
            A, D = X[a], X[b] - X[a]; L2 = float(D @ D); best = None
            for v in bv:
                if v == a or v == b or fd(v) != fd(a) or v in T[fi] or (a, v) in run or (v, b) in run: continue
                t = float((X[v] - A) @ D) / L2
                if not 0.01 < t < 0.99: continue
                d = float(np.linalg.norm(A + D * t - X[v]))
                if d <= tol and (best is None or d < best[0]): best = (d, v, t)
            if best is None: continue
            d, v, t = best; f = F[fi]; k = T[fi].index(a)
            ca, cb, cc = f[k], f[(k + 1) % 3], f[(k + 2) % 3]
            cn = len(cp); cp.append(v); cu.append(tuple(np.array(cu[ca]) * (1 - t) + np.array(cu[cb]) * t))
            run |= {(a, v), (v, b), (v, T[fi][(k + 2) % 3]), (T[fi][(k + 2) % 3], v)}
            F[fi] = (ca, cn, cc); add.append((cn, cb, cc)); done.add(fi); split += 1; worst = max(worst, d); changed = True
        F += add
        if not changed:
            if wide: break
            wide = 1   # (what is left: a few slits that open into a small triangle)
    # what is left: a face folded on its own twin or hanging on by one edge (they go), and two gaps of four corners (each gets two faces of the skin beside it)
    def twins(F):
        drop = set(); seen = {}
        for i, t in enumerate(tuple(cp[c] for c in f) for f in F):
            k = tuple(sorted(t))
            if k in seen: drop |= {i, seen.pop(k)}
            else: seen[k] = i
        return [f for i, f in enumerate(F) if i not in drop], len(drop)
    F, flaps = twins(F)
    while True:
        T = tri(); n = {}
        for t in T:
            for k in range(3): e = (min(t[k], t[(k + 1) % 3]), max(t[k], t[(k + 1) % 3])); n[e] = n.get(e, 0) + 1
        bad = [i for i, t in enumerate(T) if sorted((n[(min(t[k], t[(k + 1) % 3]), max(t[k], t[(k + 1) % 3]))] for k in range(3)))[0::2] == [1, 3]]
        if not bad: break
        del F[bad[0]]; flaps += 1
    filled = 0
    while True:
        T = tri(); B = border(T); nxt = {b: (a, f) for (a, b), f in sorted(B.items())}; best = None
        for (a, b), f in sorted(B.items()):          # an ear: c -> a -> b, both open
            if a not in nxt: continue
            c = nxt[a][0]
            if c == b: continue
            size = float(np.linalg.norm(np.cross(X[b] - X[a], X[c] - X[a]))) + (1.0 if (b, c) not in B and any(b in t and c in t for t in T) else 0.0)   # (a corner cut along an edge that exists: last)
            if best is None or size < best[0]: best = (size, a, b, c, f)
        if best is None: break
        _, a, b, c, f = best; ca, cb = F[f][T[f].index(a)], F[f][T[f].index(b)]
        D = X[b] - X[a]; t = min(1.0, max(0.0, float((X[c] - X[a]) @ D) / float(D @ D))); cn = len(cp); cp.append(c); cu.append(tuple(np.array(cu[ca]) * (1 - t) + np.array(cu[cb]) * t))
        F.append((cb, ca, cn)); filled += 1
    F, k = twins(F); flaps += k; left = border(tri())
    used, F = np.unique(np.array(F, np.int64), return_inverse=True); F = F.reshape(-1, 3); P2 = np.array([X[cp[c]] for c in used]); cu = [cu[c] for c in used]
    return P2, np.array(cu), np.array(F, np.int64), dict(before=n0, left=len(left), welded=welded, split=split, flaps=flaps, filled=filled, worst=worst)


# ---------------------------------------------------------------- 2. THE PIECES: grown over the mesh's own faces from a seed on each plate; a valley (a concave crease) and a change of colour cost far more than distance
# a seed = (from where the ray comes, two coordinates): 'f' front (x, y) · 'b' back (x, y) · 'l' his left, from +x (z, y) · 'r' his right, from -x (z, y) · 'u' from below (x, z)
SEEDS = {
    'head': [('f', 0.06, 2.4), ('f', 0.06, 2.0), ('f', -0.1, 2.23), ('f', 0.22, 2.23), ('b', 0.05, 2.45), ('l', 0.05, 2.35), ('r', 0.1, 2.35), ('f', 0.06, 2.1), ('l', 0.3, 2.2), ('r', 0.3, 2.2)],
    'neck': [('f', 0.0, 1.93), ('r', 0.1, 2.05)],
    'chest': [('f', -0.15, 1.72), ('f', 0.25, 1.72), ('f', 0.04, 1.66), ('b', 0.3, 1.9), ('b', 0.0, 1.9), ('b', 0.45, 1.8), ('b', 0.15, 2.25), ('b', 0.05, 1.7), ('f', 0.38, 1.6), ('f', 0.3, 1.95), ('f', -0.26, 2.0), ('f', 0.39, 2.1), ('b', 0.5, 1.55), ('b', -0.2, 1.6), ('f', 0.04, 1.5), ('f', 0.4, 1.5), ('f', -0.22, 1.5)],
    'pelvis': [('f', 0.05, 1.24), ('f', 0.33, 1.3), ('f', -0.2, 1.3), ('b', 0.2, 1.35), ('b', 0.4, 1.33), ('b', 0.0, 1.33), ('b', 0.25, 1.15), ('f', 0.05, 1.05)],
    'spine': [('b', 0.23, 1.5)],
    'padL': [('f', 0.65, 1.95), ('l', 0.15, 1.95), ('l', 0.05, 1.77), ('b', 0.75, 1.95)],
    'padR': [('f', -0.45, 1.95), ('r', -0.25, 1.95), ('r', -0.3, 1.75), ('b', -0.35, 1.95)],
    'gauntletL': [('f', 0.95, 1.4), ('l', 0.15, 1.35), ('f', 0.76, 1.45), ('f', 0.77, 1.25), ('b', 0.85, 1.3)],
    'handL': [('l', 0.4, 1.05), ('f', 0.68, 1.0), ('f', 0.85, 0.88), ('f', 0.9, 1.08), ('b', 0.9, 1.05), ('b', 0.8, 0.86)],
    'cannon': [('r', -0.4, 1.4), ('r', -0.2, 1.2), ('r', 0.1, 1.0), ('r', 0.3, 0.9), ('f', -0.72, 1.18), ('f', -0.55, 1.1), ('f', -0.9, 0.8), ('f', -0.55, 1.4), ('b', -0.5, 1.2), ('b', -0.7, 1.0), ('b', -0.9, 0.8), ('f', -0.4, 1.25), ('f', -0.7, 1.4), ('b', -0.7, 1.3)],
    'thighL': [('f', 0.4, 1.05), ('l', 0.1, 1.05), ('l', -0.02, 0.9), ('b', 0.5, 1.0), ('f', 0.27, 0.95), ('f', 0.33, 0.85), ('b', 0.38, 0.83)],
    'thighR': [('f', -0.2, 1.0), ('b', -0.25, 1.0), ('f', -0.1, 0.9), ('b', -0.35, 0.9)],
    'kneeL': [('f', 0.5, 0.75)],
    'kneeR': [('f', -0.42, 0.7)],
    'shinL': [('f', 0.6, 0.5), ('b', 0.6, 0.6), ('b', 0.65, 0.45), ('l', 0.15, 0.5), ('b', 0.7, 0.3), ('l', 0.15, 0.27), ('p', 0.78, 0.29, 0.23)],
    'shinR': [('f', -0.42, 0.5), ('b', -0.3, 0.6), ('b', -0.35, 0.45), ('r', -0.2, 0.45), ('b', -0.35, 0.3), ('f', -0.2, 0.6), ('p', -0.489, 0.247, -0.325)],
    'footL': [('f', 0.65, 0.2), ('b', 0.65, 0.08), ('l', 0.1, 0.08), ('u', 0.65, 0.05)],
    'footR': [('f', -0.45, 0.2), ('b', -0.35, 0.08), ('r', -0.25, 0.08), ('u', -0.35, -0.2)],
    'toeL': [('f', 0.6, 0.08), ('f', 0.76, 0.08)],
    'toeR': [('f', -0.53, 0.08), ('f', -0.68, 0.08)],
    # the soft ones: the undersuit between the plates + the bare skin
    'armL': [('f', 0.65, 1.6), ('b', 0.8, 1.6)], 'armR': [('f', -0.43, 1.6), ('b', -0.45, 1.6)],
    'sleeveL': [('f', 0.5, 1.75), ('b', 0.62, 1.8)], 'sleeveR': [('f', -0.35, 1.72), ('b', -0.17, 1.72)],
    'waist': [('f', 0.05, 1.38), ('f', -0.15, 1.42), ('f', 0.3, 1.42), ('b', 0.36, 1.48), ('b', 0.05, 1.48)],
    'hipL': [('f', 0.2, 1.05), ('b', 0.47, 1.13), ('b', 0.35, 0.95)], 'hipR': [('f', -0.1, 1.1), ('b', -0.04, 1.1)],
    'hamL': [('b', 0.5, 0.745), ('l', 0.1, 0.76)], 'hamR': [('b', -0.3, 0.745), ('f', -0.28, 0.72)],
    'ankleL': [('b', 0.65, 0.18)], 'ankleR': [('b', -0.35, 0.18)],
}
SOFT = ('neck', 'sleeveL', 'sleeveR', 'waist', 'hipL', 'hipR', 'hamL', 'hamR', 'ankleL', 'ankleR')
VALLEY = 0.5; HUE = 0.6                       # m a radian of valley · m a unit of brightness


def cast(X, T, seed):
    """the face a seed's ray meets first"""
    if seed[0] == 'p': return int(np.argmin(((X[T].mean(1) - np.array(seed[1:])) ** 2).sum(1)))   # (a point on the mesh itself)
    k, u, v = seed
    o, d = {'f': ((u, v, 9), (0, 0, -1)), 'b': ((u, v, -9), (0, 0, 1)), 'l': ((9, v, u), (-1, 0, 0)), 'r': ((-9, v, u), (1, 0, 0)), 'u': ((u, -9, v), (0, 1, 0))}[k]
    o, d = np.array(o, float), np.array(d, float)
    a, e1, e2 = X[T[:, 0]], X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]
    h = np.cross(d, e2); det = (e1 * h).sum(1); det = np.where(np.abs(det) < 1e-12, 1e-12, det)
    s = o - a; p = (s * h).sum(1) / det; q = np.cross(s, e1); w = (q @ d) / det; t = (q * e2).sum(1) / det
    ok = (p >= -1e-9) & (w >= -1e-9) & (p + w <= 1 + 1e-9) & (t > 0)
    assert ok.any(), f'a seed in the air: {seed}'
    return int(np.argmin(np.where(ok, t, 1e9)))


def face_frame(X, T):
    n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); A = np.linalg.norm(n, axis=1)
    return n / np.maximum(A, 1e-12)[:, None], A / 2, X[T].mean(1)


def neighbours(T):
    E = {}
    for fi, t in enumerate(T):
        for k in range(3): E.setdefault((int(t[k]), int(t[(k + 1) % 3])), fi)
    return [(f, E[(b, a)], a, b) for (a, b), f in sorted(E.items()) if a < b and (b, a) in E]


def pieces(X, T, lum):
    """a name a face"""
    import heapq
    fn, area, c = face_frame(X, T); nb = [[] for _ in T]
    for f, g, a, b in neighbours(T):
        ang = math.acos(max(-1.0, min(1.0, float(fn[f] @ fn[g])))); concave = (c[g] - c[f]) @ fn[f] > 0
        w = float(np.linalg.norm(c[f] - c[g])) + (VALLEY * max(0.0, ang - 0.2) if concave else 0.0) + HUE * max(0.0, abs(lum[f] - lum[g]) - 0.12)
        nb[f].append((w, g)); nb[g].append((w, f))
    names = list(SEEDS); D = [1e9] * len(T); L = [-1] * len(T); H = []
    for i, n in enumerate(names):
        for s in SEEDS[n]: H.append((0.0, i, cast(X, T, s)))
    heapq.heapify(H)
    while H:
        d, i, f = heapq.heappop(H)
        if L[f] >= 0: continue
        L[f] = i; D[f] = d
        for w, g in nb[f]:
            if L[g] < 0: heapq.heappush(H, (d + w, i, g))
    return names, np.array(L), np.array(D)


# ---------------------------------------------------------------- 2b. THE CUTS: the head on a clean neck of its own (`neck`), the bare gun arm IN the cannon (a stump goes on inside), the knee caps ON the cloth; every hole closed with a plug: no skin is ever pulled there
CUTS = [(('cannon',), 'armR', 'cannon'), (('kneeL',), 'hamL', 'kneeL'), (('kneeR',), 'hamR', 'kneeR')]   # (the piece that comes off · whose the stump is · whose the plug)
NECK = dict(m=12, foot=0.80, waist=0.95, line=(1.85, 2.05), nape=2.05, skull=(0.185, 0.135))   # the neck: points a ring · its foot's size in the collar's hole · how much it narrows half way · the line skin / cloth: its height in front, behind (m) · how low the skull's back edge comes down inside the collar (y) · its half width, its depth there (m)


def patch(Uc, L, k, lum, img, mid=None):
    """a plain spot of a piece's own picture → its centre + radius (UV): the face with the widest circle in it whose brightness is the piece's middle one"""
    m = np.nonzero(L == k)[0]; mid = float(np.median(lum[m])) if mid is None else mid; H, W = img.shape; best = (0, None)
    for i in m:
        a, b, c = Uc[i]; la, lb, lc = np.linalg.norm(b - c), np.linalg.norm(c - a), np.linalg.norm(a - b); pr = la + lb + lc
        if pr < 1e-9 or abs(lum[i] - mid) > 0.05: continue
        r = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / pr; q = (a * la + b * lb + c * lc) / pr
        x, y, w = int(q[0] * W), int(q[1] * H), max(1, int(r * W * 0.6)); spot = img[max(0, y - w):y + w + 1, max(0, x - w):x + w + 1]
        if spot.max() - spot.min() < 0.12 and r > best[0]: best = (r, (q, r * 0.55))
    return best[1]


def loops(T, H):
    """the borders of the faces H, as rings of points in the faces' own direction"""
    E = {(int(T[f][k]), int(T[f][(k + 1) % 3])) for f in np.nonzero(H)[0] for k in range(3)}; nx = {a: b for a, b in E if (b, a) not in E}; out = []
    assert len(nx) == sum((b, a) not in E for a, b in E), 'a border that touches itself'
    while nx:
        l = [min(nx)]
        while nx[l[-1]] != l[0]: l.append(nx[l[-1]])
        for a in l: del nx[a]
        out.append(l)
    return out


def wrap(Q, C, axis, spot, high):
    """faces (their corners Q) wound round an axis onto a plain spot of the picture → the UVs: as a label round a can, no face edge-on"""
    u = np.cross(axis, [0.0, 0.0, 1.0] if abs(axis[2]) < 0.8 else [1.0, 0.0, 0.0]); u /= np.linalg.norm(u); v = np.cross(axis, u); D = Q - C; m = D.mean(1); a0 = np.arctan2(m @ v, m @ u); a = np.arctan2(D @ v, D @ u)
    a = a0[:, None] + (a - a0[:, None] + math.pi) % (2 * math.pi) - math.pi; return spot[0] + np.stack([a / math.pi * 0.7, np.clip(D @ axis / high, -1, 1) * 0.6], 2) * spot[1]


def neck(X, T, Uc, L, names, lum, skin_, cloth):
    """the made throat (half skin, half cloth, ragged on both sides) out; in its place ONE clean skin from the jaw down to the chest: the head's edge → a ring half way (`neck`: pale skin, it bends) → its foot, a ring in the collar → the collar's rim (the chest's: cloth)"""
    head, old = L == names.index('head'), L == names.index('neck'); (top,), (rim,) = loops(T, head), loops(T, head | old)
    own = {a: len(X) + i for i, a in enumerate(top)}; X = np.vstack([X, X[top]]); T = T.copy(); T[head] = [[own.get(int(a), int(a)) for a in t] for t in T[head]]; top = [own[a] for a in top]   # (at the back the skull and the collar shared their points)
    C = X[rim].mean(0); behind = lambda q: np.clip((0.14 - q[:, 2]) / 0.22, 0, 1)
    def rounded(l, w, h):
        """the back half of a ring (it has notches that fold inward) laid on an oval, evenly spaced, at the height h; w = its half width, its depth behind"""
        q = X[l]; k = behind(q); a = np.unwrap(np.arctan2(q[:, 2] - C[2], q[:, 0] - C[0])); turn = math.copysign(2 * math.pi, np.unwrap(np.append(a, a[0]))[-1] - a[0]); free = k > 0.25
        for _ in range(400): p, n = np.roll(a, 1), np.roll(a, -1); p[0] -= turn; n[-1] += turn; a = np.where(free, (p + n) / 2, a)
        e = np.stack([C[0] + w[0] * np.cos(a), q[:, 1] * (1 - k) + np.minimum(q[:, 1], h) * k, C[2] + np.where(np.sin(a) < 0, w[1], 0.2) * np.sin(a)], 1); k = np.clip((k - 0.25) / 0.35, 0, 1)[:, None]
        flat = q.copy(); flat[:, 1] = e[:, 1]; X[l] = flat * (1 - k) + e * k
    rounded(top, NECK['skull'], NECK['nape'])   # (the skull's back edge goes down behind the collar, level and round: no ragged gap over it)
    way = 1 if np.unwrap(np.arctan2(X[rim][:, 2] - C[2], X[rim][:, 0] - C[0]))[-1] > np.arctan2(X[rim[0]][2] - C[2], X[rim[0]][0] - C[0]) else -1
    def wind(l):
        """a ring from its first point past angle 0 on, its angles never going back"""
        a = way * np.arctan2(X[l][:, 2] - C[2], X[l][:, 0] - C[0]) % (2 * math.pi); i = int(a.argmin()); l = l[i:] + l[:i]; a = np.unwrap(np.roll(a, -i)); return l, np.minimum(np.maximum.accumulate(a), a[0] + 2 * math.pi)
    at = 2 * math.pi * (np.arange(NECK['m']) + 0.5) / NECK['m']
    def on(l, a): return np.stack([np.interp(at, np.append(a, a[0] + 2 * math.pi), np.append(X[l][:, i], X[l[0], i]), period=None) for i in range(3)], 1)
    top, ta = wind(top); rim, ra = wind(rim); P0, P2 = on(rim, ra), on(top, ta)
    foot = C + (P0 - C) * NECK['foot']; foot[:, 1] = np.interp(-foot[:, 2], [-0.16, 0.14], NECK['line'])   # (one level line round him, higher behind)
    mid = (foot + P2) / 2; c = mid.mean(0); mid[:, [0, 2]] = c[[0, 2]] + (mid[:, [0, 2]] - c[[0, 2]]) * NECK['waist']
    n = len(X); X = np.vstack([X, foot, mid]); foot, mid = list(range(n, n + NECK['m'])), list(range(n + NECK['m'], n + 2 * NECK['m'])); F = []; G = []
    def strip(a, aa, b, ba, out):
        """the band between a ring above (a) and the one under it (b), both the same way round"""
        i = j = 0; aa, ba = np.append(aa, aa[0] + 2 * math.pi), np.append(ba, ba[0] + 2 * math.pi)
        while i < len(a) or j < len(b):
            if j == len(b) or (i < len(a) and aa[i + 1] + aa[i] <= ba[j + 1] + ba[j]): out.append((a[(i + 1) % len(a)], a[i % len(a)], b[j % len(b)])); i += 1
            else: out.append((b[j % len(b)], b[(j + 1) % len(b)], a[i % len(a)])); j += 1
    strip(top, ta, mid, at, F); strip(mid, at, foot, at, F); strip(foot, at, rim, ra, G)
    dark = head & (lum < 0.45) & (X[T].mean(1)[:, 2] < 0.12); Uc = Uc.copy(); Uc[dark] = skin_[0] + (X[T[dark]] - C)[:, :, [0, 1]] / 0.6 * skin_[1]   # (black cloth painted on the skull's lower back: skin)
    black = (L == names.index('chest')) & (lum < 0.13) & np.isin(T, rim).any(1); Uc[black] = wrap(X[T[black]], C, np.array([0.0, 1.0, 0.0]), cloth, 0.35)   # (and the pure black at the collar's rim: its cloth)
    made = X; spot_g = cloth[0] + (X[np.array(G)] - C)[:, :, [0, 2]] / 0.42 * cloth[1]
    T = np.vstack([T[~old], F, G]); used, Ti = np.unique(T, return_inverse=True)   # (the old throat's own points go)
    return X[used], Ti.reshape(-1, 3), np.vstack([Uc[~old], wrap(made[np.array(F)], C, np.array([0.0, 1.0, 0.0]), skin_, 0.25), spot_g]), np.concatenate([L[~old], np.full(len(F), names.index('neck')), np.full(len(G), names.index('chest'))])


def cut(X, T, Uc, L, names, lum, img):
    """CUTS, done → X, T, the corners' UVs, the faces' pieces, how many faces came"""
    n0 = len(T)
    def cap(l, way, steps, m, spot, name, X, T, Uc, L):
        """a ring of points closed: ring after ring of m points (each: how far along `way`, its size), then flat; no step = flat at once"""
        n = len(l); Q = X[l]; C = Q.mean(0); at = [round(i * n / m) for i in range(m)]; F = []; last = list(l)
        for q, (h, k) in enumerate(steps):
            r = list(range(len(X), len(X) + m)); D = (Q[at] - C) * k; X = np.vstack([X, C + D - np.outer(D @ way, way) * q + way * h])   # (the second ring lies flat)
            for i in range(m):
                j = (i + 1) % m
                if q: F += [(last[j], last[i], r[i]), (last[j], r[i], r[j])]; continue
                lo, hi = at[i], at[j] if j else n; mid = (lo + hi + 1) // 2
                F += [(l[(a + 1) % n], l[a], r[i] if a < mid else r[j]) for a in range(lo, hi)] + [(l[mid % n], r[i], r[j])]
            last = r
        a, b = 0, len(last) - 1; flip = True                                   # (flat: a zigzag across, no point more)
        while b - a > 1:
            c = a + 1 if flip else b - 1; F.append((last[c], last[a], last[b])); a, b = (c, b) if flip else (a, c); flip = not flip
        F = np.array(F); u = np.cross(way, [0.0, 0.0, 1.0] if abs(way[2]) < 0.8 else [1.0, 0.0, 0.0]); u /= np.linalg.norm(u); v = np.cross(way, u); D = X[F] - C; big = np.linalg.norm(Q - C, axis=1).max()
        return X, np.vstack([T, F]), np.vstack([Uc, spot[0] + np.stack([D @ u, D @ v], 2) / big * spot[1]]), np.append(L, np.full(len(F), names.index(name)))
    of = lambda nm, mid=None: patch(Uc, L, names.index(nm), lum, img, mid)
    spots = {'skin': of('armR', 0.57), 'hole': of('waist')}
    keep = L != names.index('neck'); X, T, Uc, L = neck(X, T, Uc, L, names, lum, of('head', 0.62), of('chest', 0.18)); n0 = int(keep.sum()); lum = np.append(lum[keep], np.ones(len(T) - n0))
    for group, stump, hole in CUTS:
        H = np.isin(L, [names.index(g) for g in group]); ring = loops(T, H); assert len(ring) == 1, f'{group}: {len(ring)} borders'
        l = ring[0]; Q = X[l]; C = Q.mean(0); up = np.cross(Q - C, np.roll(Q, -1, 0) - C).sum(0); up /= np.linalg.norm(up)
        if up @ (X[np.unique(T[H])].mean(0) - C) < 0: up = -up                 # (up = from the hole into the piece that comes off)
        new = {a: len(X) + i for i, a in enumerate(l)}; X = np.vstack([X, Q + up * 0.0003]); T = T.copy(); T[H] = [[new.get(int(a), int(a)) for a in t] for t in T[H]]; l2 = [new[a] for a in l]
        if stump == 'armR': e = np.nonzero((L == names.index(stump)) & np.isin(T, l).any(1) & (lum < 0.45))[0]; Uc[e] = wrap(X[T[e]], C, up, spots['skin'], 0.25)   # (the dark seam painted round the arm at the cuff: skin)
        X, T, Uc, L = cap(l[::-1], up, [(0.10, 0.90)] if stump == 'armR' else [(0.025, 0.62)], 7, spots['skin' if stump == 'armR' else 'hole'], stump, X, T, Uc, L); X, T, Uc, L = cap(l2, up, [], 7, spots['hole'], hole, X, T, Uc, L); lum = np.append(lum, np.ones(len(T) - len(lum)))
    assert not border(T), 'a cut left open'
    return X, T, Uc, L, len(T) - n0


# ---------------------------------------------------------------- 3. THE SKIN: a plate = one bone, whole; the undersuit + the bare skin between them = the smooth (harmonic) blend of the plates it touches
BONE_OF = {'head': 'Head', 'armL': 'UpperArmL', 'armR': 'UpperArmR', 'chest': 'Chest', 'pelvis': 'Hips', 'spine': 'Spine', 'padL': 'PadL', 'padR': 'PadR', 'gauntletL': 'ForeArmL', 'handL': 'HandL', 'cannon': 'Cannon',
           'thighL': 'ThighL', 'thighR': 'ThighR', 'kneeL': 'KneeL', 'kneeR': 'KneeR', 'shinL': 'ShinL', 'shinR': 'ShinR', 'footL': 'FootL', 'footR': 'FootR', 'toeL': 'ToeL', 'toeR': 'ToeR'}
BONES = ['Hips', 'Spine', 'Chest', 'Head', 'PadL', 'PadR', 'UpperArmL', 'ForeArmL', 'HandL', 'UpperArmR', 'Cannon',
         'ThighL', 'KneeL', 'ShinL', 'FootL', 'ToeL', 'ThighR', 'KneeR', 'ShinR', 'FootR', 'ToeR']
PARTS = ['head', 'chest', 'pelvis', 'spine', 'padL', 'padR', 'cannon', 'gauntletL', 'handL', 'thighL', 'thighR', 'kneeL', 'kneeR', 'shinL', 'shinR', 'footL', 'footR', 'toeL', 'toeR', 'armL', 'armR']
# THE JOINTS (m, the mesh as made: he stands turned 20 deg to his right, his head turned back to the front)
JOINT = {'Hips': (0.12, 1.12, -0.07), 'Spine': (0.13, 1.30, -0.08), 'Chest': (0.13, 1.46, -0.08), 'Head': (0.05, 1.98, -0.02),
         'ShoulderL': (0.60, 1.88, 0.13), 'ElbowL': (0.85, 1.45, 0.07), 'WristL': (0.84, 1.12, 0.33), 'ShoulderR': (-0.32, 1.88, -0.25), 'ElbowR': (-0.49, 1.42, -0.38),
         'HipL': (0.31, 1.12, 0.00), 'KneeL': (0.50, 0.735, 0.22), 'AnkleL': (0.655, 0.22, 0.14), 'BallL': (0.67, 0.01, 0.31),
         'HipR': (-0.07, 1.12, -0.14), 'KneeR': (-0.355, 0.73, -0.01), 'AnkleR': (-0.372, 0.22, -0.21), 'BallR': (-0.50, 0.01, -0.08)}
JOINT = {k: np.array(v, float) for k, v in JOINT.items()}
FACE_HIPS, FACE_CHEST = 20.0, 23.5             # deg: how far the mesh's hips / chest are turned to his right
TOE = {'L': 6.0, 'R': -45.0}                   # deg: where each foot points as made
BARREL = np.array([-0.376, -0.599, 0.707])     # the cannon's axis (its cross-sections' centres), MOUTH = the rim's centre
BARREL /= np.linalg.norm(BARREL)
MOUTH = np.array([-0.892, 0.781, 0.378])
BARREL_YAW, BARREL_DOWN = math.degrees(math.atan2(-BARREL[0], BARREL[2])), math.degrees(math.asin(-BARREL[1]))


def skin(X, T, names, L, area):
    """→ W (positions × bones, rows summing to 1), PART (a position: 0 = soft)"""
    n, nb = len(X), len(BONES); vote = np.zeros((n, len(names)))
    for k in range(3): np.add.at(vote, (T[:, k], L), area + 1e-9)
    for i, nm in enumerate(names):
        if nm in SOFT: vote[:, i] = 0
    rigid = vote.max(1) > 0; best = vote.argmax(1)
    W = np.zeros((n, nb)); part = np.zeros(n, np.int64); pin = rigid.copy()
    for v in np.nonzero(rigid)[0]: W[v, BONES.index(BONE_OF[names[best[v]]])] = 1.0; part[v] = 1 + PARTS.index(names[best[v]])
    for box in PIN:
        m = np.all([(X[:, k] > box[k][0]) & (X[:, k] < box[k][1]) for k in range(3)], axis=0); W[m] = 0; W[m, BONES.index('Hips')] = 1.0; part[m] = 1 + PARTS.index('pelvis'); pin |= m
    m = np.all([(X[:, k] > CROTCH[k][0]) & (X[:, k] < CROTCH[k][1]) for k in range(3)], axis=0) & (part != 1 + PARTS.index('pelvis')) & rigid; W[m] = 0; part[m] = 0; pin[m] = False
    free = np.nonzero(~pin)[0]; at = {int(v): i for i, v in enumerate(free)}
    E = sorted({(min(int(t[k]), int(t[(k + 1) % 3])), max(int(t[k]), int(t[(k + 1) % 3]))) for t in T for k in range(3)})
    A = np.zeros((len(free), len(free))); B = np.zeros((len(free), nb))
    for a, b in E:
        w = 1.0 / max(0.01, float(np.linalg.norm(X[a] - X[b])))
        for p, q in ((a, b), (b, a)):
            if p in at:
                i = at[p]; A[i, i] += w
                if q in at: A[i, at[q]] -= w
                else: B[i] += w * W[q]
    S = np.linalg.solve(A, B); S = np.clip(np.round(S, 6), 0, None)
    W[free] = S / S.sum(1, keepdims=True)
    return W, part


# THE STREAK: the delivery painted a pale stripe over the black cloth inside his left collar (texture pixels of 1024: the box it lies in): those few faces take the plain cloth beside it
STREAK, CLOTH = (964, 205, 990, 247), (993.5, 256.0)
# THE BELT's BACK: the roof of the pack over the buckle is the belt's, never the waist's (m: x, y, z from … to)
CROTCH = ((-0.09, 0.09), (0.88, 1.03), (-0.15, 0.12))   # (the thigh plates' inner tips under the crotch: cloth, they give)
PIN = [((0.08, 0.27), (1.40, 1.4435), (-0.40, -0.2985)), ((0.195, 0.21), (1.42, 1.4435), (-0.30, -0.29))]


def repaint(Uc, look):
    """a face with the streak in it → a small patch of the cloth"""
    out = Uc.copy(); m = Uc.mean(1) * 1024; H, W = look.shape; n = 0
    for i in np.nonzero((m[:, 0] > STREAK[0]) & (m[:, 0] < STREAK[2]) & (m[:, 1] > STREAK[1]) & (m[:, 1] < STREAK[3]))[0]:
        w = np.array([(a + 0.3, b + 0.3, 11.4 - a - b) for a in range(12) for b in range(12 - a)]) / 12; p = w @ Uc[i]
        if look[np.clip((p[:, 1] * H).astype(int), 0, H - 1), np.clip((p[:, 0] * W).astype(int), 0, W - 1)].max() > 0.25: out[i] = np.array(CLOTH) / 1024 + (Uc[i] - Uc[i].mean(0)) * 0.2; n += 1
    return out, n


INSET, INSET_EDGE = 1.1 / 512, 0.3 / 512   # (of the picture: a texel of the 512 albedo; less where a painted edge — the eye's rim — runs over the seam)


def inset(UV, F, lum):
    """every UV island drawn in by a texel at its rim: a shrunk texture never brings the neighbour island's colour across a seam (the pale / dark lines over the face)"""
    run = {}
    for f in F:
        for k in range(3): run[(int(f[k]), int(f[(k + 1) % 3]))] = int(f[(k + 2) % 3])
    ins = np.zeros_like(UV); room = np.full(len(UV), 1.0)
    for (a, b), c in sorted(run.items()):
        if (b, a) in run: continue
        e = UV[b] - UV[a]; l = float(np.linalg.norm(e))
        if l < 1e-9: continue
        n = np.array([-e[1], e[0]]) / l; h = float((UV[c] - UV[a]) @ n)
        if h < 0: n, h = -n, -h
        for v in (a, b): ins[v] += n; room[v] = min(room[v], h * 0.4)
    l = np.linalg.norm(ins, axis=1); m = l > 1e-6; out = UV.copy(); n = ins[m] / l[m][:, None]; H, W = lum.shape
    look = np.array([lum[np.clip(((UV[m] + n * a / 512 + np.stack([-n[:, 1], n[:, 0]], 1) * b / 512)[:, 1] * H).astype(int), 0, H - 1),
                         np.clip(((UV[m] + n * a / 512 + np.stack([-n[:, 1], n[:, 0]], 1) * b / 512)[:, 0] * W).astype(int), 0, W - 1)] for a in (1.5, 3, 5) for b in (-3, 0, 3)])
    out[m] += n * np.minimum(np.where(look.max(0) - look.min(0) > 0.3, INSET_EDGE, INSET), room[m])[:, None]
    return np.clip(out, 0, 1)


def quantize(W):
    """4 bones a vertex, bytes summing to 255"""
    J, Q = np.zeros((len(W), 4), np.int64), np.zeros((len(W), 4), np.int64)
    for v, row in enumerate(W):
        it = sorted(((round(float(x), 6), b) for b, x in enumerate(row) if x > 0.02), key=lambda p: (-p[0], p[1]))[:4]
        tot = sum(x for x, _ in it); q = [int(round(x / tot * 255)) for x, _ in it]; q[0] += 255 - sum(q)
        for c, ((_, b), w) in enumerate(zip(it, q)): J[v, c] = b; Q[v, c] = w
    return J, Q


# ---------------------------------------------------------------- 4. THE NORMALS: by position (a UV seam is no edge), area-weighted as the delivery's own (its normal map was baked against those), split at a crease; the head, the bare skin + the cloth never split
CREASE = 62.0


def normals(X, T, soft_face):
    fn, area, _ = face_frame(X, T); at = [[] for _ in X]
    for f, t in enumerate(T):
        for k in range(3): at[t[k]].append((f, k))
    E = {}
    for f, g, a, b in neighbours(T): E[(a, b)] = E[(b, a)] = (f, g)
    C = np.zeros((len(T), 3, 3)); cos = math.cos(math.radians(CREASE))
    for v, fs in enumerate(at):
        par = {f: f for f, _ in fs}
        def fd(a):
            while par[a] != a: a = par[a]
            return a
        for f, k in fs:
            for q in (T[f][(k + 1) % 3], T[f][(k + 2) % 3]):
                e = E.get((v, int(q)))
                if e is None: continue
                a, b = e
                if (soft_face[a] and soft_face[b]) or fn[a] @ fn[b] > cos: par[fd(max(a, b))] = fd(min(a, b)) if fd(a) != fd(b) else fd(a)
        if all(soft_face[f] for f, _ in fs): par = {f: fs[0][0] for f, _ in fs}   # (one skin, also across the few border points left)
        S = {}
        for f, _ in fs: S[fd(f)] = S.get(fd(f), 0) + fn[f] * area[f]
        for f, k in fs:
            s = S[fd(f)]; l = np.linalg.norm(s); C[f, k] = s / l if l > 1e-12 else fn[f]
    return C


# ---------------------------------------------------------------- 5. THE POSES: angles in the SQUARE frame (0 = facing +z); pitch + = leaning forward / a limb swung back, yaw + = to his left, roll + = to his right
def Rx(d): c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def Ry(d): c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def Rz(d): c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def ypr(y, p, r): return Ry(y) @ Rx(p) @ Rz(r)


def quat(R):
    """(x, y, z, w), w >= 0"""
    k = [1 + R[0, 0] + R[1, 1] + R[2, 2], 1 + R[0, 0] - R[1, 1] - R[2, 2], 1 - R[0, 0] + R[1, 1] - R[2, 2], 1 - R[0, 0] - R[1, 1] + R[2, 2]]; i = int(np.argmax(k)); s = 2 * math.sqrt(k[i])
    q = [((R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4), (s / 4, (R[0, 1] + R[1, 0]) / s, (R[0, 2] + R[2, 0]) / s, (R[2, 1] - R[1, 2]) / s),
         ((R[0, 1] + R[1, 0]) / s, s / 4, (R[1, 2] + R[2, 1]) / s, (R[0, 2] - R[2, 0]) / s), ((R[0, 2] + R[2, 0]) / s, (R[1, 2] + R[2, 1]) / s, s / 4, (R[1, 0] - R[0, 1]) / s)][i]
    q = np.array(q); q /= np.linalg.norm(q); return q if q[3] >= 0 else -q


def unquat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def part_way(R, k):
    """k of a rotation"""
    q = quat(R); a = math.acos(max(-1.0, min(1.0, q[3]))); s = math.sin(a)
    if s < 1e-7: return np.eye(3)
    ax = q[:3] / s; return unquat(np.append(ax * math.sin(a * k), math.cos(a * k)))


# one pose = these numbers. STANCE = the mesh exactly as made.
#  h: the hips' shift from where they were made (m) · hy hp hr / cy cp cr / ny np nr: the hips, the chest, the head · by up br: the barrel's yaw, its raise from as made (36.8 = level), its roll
#  nx nu nz: the head's own place in the collar (m, in the chest's frame) · ry rp rr: the right upper arm against the chest · ly lp lr: the left one · le ley: the left elbow, bent · wp wr: the left wrist · rs: the right shoulder driven back (m)
#  nt: the head turned on its own neck
#  feet: x z = from where they were made (m), a = their turn from as made (deg), y = lift, p = heel up, t = toe bend, r = fallen outward · o = the knee fallen outward
KEYS = ['hx', 'hy_', 'hz', 'hy', 'hp', 'hr', 'cy', 'cp', 'cr', 'ny', 'np', 'nr', 'nt', 'nx', 'nu', 'nz', 'by', 'up', 'br', 'ry', 'rp', 'rr', 'rs', 'ly', 'lp', 'lr', 'le', 'ley', 'wp', 'wr'] + [f + k for f in 'LR' for k in 'xzayptro']
STANCE = {k: 0.0 for k in KEYS}; STANCE.update(hy=-FACE_HIPS, cy=-FACE_CHEST, by=-BARREL_YAW)


def pose(**kw):
    d = dict(STANCE); assert all(k in d for k in kw), kw; d.update(kw); return d


def about(R, p, q=None):
    """the rigid move that turns by R about the joint made at p, which now stands at q"""
    M = np.eye(4); M[:3, :3] = R; M[:3, 3] = (p if q is None else q) - R @ p; return M


def leg(s, Mh, d):
    """two-bone IK: hip → knee → ankle, the knee over the toes"""
    H0, K0, A0 = JOINT['Hip' + s], JOINT['Knee' + s], JOINT['Ankle' + s]; H = (Mh @ np.append(H0, 1))[:3]
    turn = d[s + 'a']; sg = 1 if s == 'L' else -1; roll = Rz(-sg * d[s + 'r']); Rf = Ry(turn) @ (Ry(TOE[s]) @ roll @ Rx(d[s + 'p']) @ Ry(-TOE[s]))
    B0 = JOINT['Ball' + s]   # (the turn is about the ankle, the heel's lift about the ball: a rolling foot never slides)
    A = np.array([d[s + 'x'], d[s + 'y'], d[s + 'z']]) + A0 + (Rf - Ry(turn)) @ (A0 - B0)
    l1, l2 = float(np.linalg.norm(K0 - H0)), float(np.linalg.norm(A0 - K0)); D = A - H; L = float(np.linalg.norm(D)); over = L / (l1 + l2)
    if over > 0.999: H = A - D / L * (l1 + l2) * 0.999; D = A - H; L = float(np.linalg.norm(D))
    u = D / L; x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0.0, l1 * l1 - x * x))
    D0 = A0 - H0; u0 = D0 / np.linalg.norm(D0); b0 = (K0 - H0) - u0 * float((K0 - H0) @ u0); b0 /= np.linalg.norm(b0)
    hipturn = math.degrees(math.atan2(Mh[0, 2], Mh[2, 2]))
    lie = d['hp'] * clamp((-d['hp'] - 15) / 50)   # (he goes down on his back: the knees point where his front points)
    b = Ry(turn * 0.65 + hipturn * 0.35) @ Rx(lie) @ b0; b = b - u * float(b @ u); b /= np.linalg.norm(b)
    if d[s + 'o']: w = np.cross(b, u) * sg; w = w if w[0] * sg > 0 else -w; o = math.radians(d[s + 'o']); b = b * math.cos(o) + w * math.sin(o)
    K = H + u * x + b * h
    def frame(d_, b_): d_ = d_ / np.linalg.norm(d_); n = np.cross(d_, b_); n /= np.linalg.norm(n); return np.stack([d_, n, np.cross(n, d_)], 1)
    n0, n1 = np.cross(u0, b0), np.cross(u, b)
    Rt = frame(K - H, b) @ frame(K0 - H0, b0).T; Rs = frame(A - K, b) @ frame(A0 - K0, b0).T
    # the shin follows the foot's turn, the thigh the hip's: the rest of the twist is shared
    out = {'Thigh' + s: about(Rt, H0, H), 'Shin' + s: about(Rs, K0, K), 'Foot' + s: about(Rf, A0, A)}
    # the cap sits half way over the joint; the deeper the bend, the more it stays with the thigh (the cloth above it never opens)
    bend = math.degrees(math.acos(max(-1.0, min(1.0, float((K - H) @ (A - K)) / (l1 * l2))))); cap = 0.5 - CAP * clamp((bend - 35) / 45)
    out['Knee' + s] = about(part_way(Rs @ Rt.T, cap) @ Rt, K0, K)
    B = (out['Foot' + s] @ np.append(B0, 1))[:3]
    out['Toe' + s] = about(Ry(turn) @ (Ry(TOE[s]) @ roll @ Rx(d[s + 'p'] - d[s + 't']) @ Ry(-TOE[s])), B0, B)
    return out, over


def solve(d):
    """a pose → {bone: its 4 × 4 from the mesh as made}, how far the legs reach (1 = straight)"""
    J = JOINT; M = {}; at = lambda b, p: (M[b] @ np.append(p, 1))[:3]
    Rh, Rc = ypr(d['hy'], d['hp'], d['hr']), ypr(d['cy'], d['cp'], d['cr']); Bh, Bc = Rh @ Ry(FACE_HIPS), Rc @ Ry(FACE_CHEST)
    M['Hips'] = about(Bh, J['Hips'], J['Hips'] + np.array([d['hx'], d['hy_'], d['hz']]))
    M['Spine'] = about(part_way(Bc @ Bh.T, 0.5) @ Bh, J['Spine'], at('Hips', J['Spine']))
    M['Chest'] = about(Bc, J['Chest'], at('Spine', J['Chest']))
    M['Head'] = about(ypr(d['ny'], d['np'], d['nr']) @ Ry(d['nt']), J['Head'], at('Chest', J['Head']) + Rc @ np.array([d['nx'], d['nu'], d['nz']]))
    for s in 'LR':
        k = s.lower(); La = ypr(d[k + 'y'], d[k + 'p'], d[k + 'r']); S = J['Shoulder' + s]; q = at('Chest', S)
        if s == 'R': q = q - Rc @ np.array([0, 0, d['rs']])
        M['UpperArm' + s] = about(Rc @ La @ Ry(FACE_CHEST), S, q)
        M['Pad' + s] = about(Rc @ part_way(La, PAD[s]) @ Ry(FACE_CHEST), S, q)
    M['Cannon'] = about(Ry(d['by']) @ Rx(-d['up']) @ Rz(d['br']) @ Ry(BARREL_YAW), J['ElbowR'], at('UpperArmR', J['ElbowR']))
    Ra = M['UpperArmL'][:3, :3] @ Ry(-FACE_CHEST)
    Rf = Ra @ Ry(d['ley']) @ Rx(-d['le']) @ Ry(FACE_CHEST)
    M['ForeArmL'] = about(Rf, J['ElbowL'], at('UpperArmL', J['ElbowL']))
    M['HandL'] = about(Rf @ Ry(-FACE_CHEST) @ Rx(d['wp']) @ Rz(d['wr']) @ Ry(FACE_CHEST), J['WristL'], at('ForeArmL', J['WristL']))
    reach = 0
    for s in 'LR': o, r = leg(s, M['Hips'], d); M.update(o); reach = max(reach, r)
    return M, reach


CAP = 0.14
PAD = {'L': 0.62, 'R': 0.4}


def ease(k): return k * k * (3 - 2 * k)
def out_(k, n=3): return 1 - (1 - k) ** n
def in_(k, n=2): return k ** n
def clamp(k): return max(0.0, min(1.0, k))
def mix(a, b, k): return {q: a[q] + (b[q] - a[q]) * k for q in a}


def track(keys, t):
    """keys = [(time, pose, the ease INTO it)] → the pose at t"""
    if t <= keys[0][0]: return dict(keys[0][1])
    for (t0, a, _), (t1, b, e) in zip(keys, keys[1:]):
        if t <= t1: return mix(a, b, e((t - t0) / (t1 - t0)))
    return dict(keys[-1][1])


# ---- THE WALK: a stomp. The left foot lands at 0, the right one half a cycle later.
WALK = dict(len=1.7, speed=0.83, down=0.60, wide=0.35, toe=13.0, lift=0.27)


def walk(ph):
    W = WALK; T = W['len']; d = pose(); tau = 2 * math.pi
    cx = 0.10
    for s, off in (('L', 0.0), ('R', 0.5)):
        q = (ph - off) % 1.0; reach = W['speed'] * T * W['down'] / 2; sg = 1 if s == 'L' else -1
        A0 = JOINT['Ankle' + s]; z0 = -0.12
        if q < W['down']:
            z = reach - W['speed'] * T * q; y = 0.0; p = t = 0.0
        else:
            k = (q - W['down']) / (1 - W['down'])
            v = -W['speed'] * T * (1 - W['down'])                                 # (the ground's own speed, in this swing's time)
            h = ease(clamp(k / 0.93)); z = -reach + 2 * reach * h + v * k * (1 - k) ** 3
            y = W['lift'] * math.sin(math.pi / 2 * clamp(k / 0.6)) ** 0.85 * (1 - in_(clamp((k - 0.68) / 0.32), 2.4))   # up, held, then SLAMMED down
            p = 46 * math.sin(math.pi / 2 * clamp(k / 0.16)) * (1 - ease(clamp((k - 0.16) / 0.52))) - 5 * math.sin(math.pi * clamp((k - 0.55) / 0.45)); t = max(0.0, p) * (1 - ease(clamp(k / 0.35)))
            y += 0.36 * math.sin(math.radians(max(0.0, -p)))
        d[s + 'x'] = cx + sg * W['wide'] - A0[0]; d[s + 'z'] = z0 + z - A0[2]; d[s + 'y'] = y; d[s + 'p'] = p; d[s + 't'] = t; d[s + 'a'] = sg * W['toe'] - TOE[s]
    # the body: it drops on every impact, climbs over the planted leg, sways onto it
    q = (ph * 2) % 1.0
    drop = (ease(clamp(q / 0.16)) if q < 0.16 else 1 - ease(clamp((q - 0.16) / 0.62)) if q < 0.78 else in_(clamp((q - 0.78) / 0.22)) * 0.25)
    drop = drop if q >= 0.16 else 0.25 + 0.75 * drop
    jolt = math.exp(-q * 7) * math.sin(q * 11)                                    # (the armour takes the shock a moment later)
    side = math.sin(tau * ph + 0.35)                                              # +: over the left foot
    d['hx'] = cx - JOINT['Hips'][0] + 0.070 * side; d['hy_'] = -0.088 - 0.072 * drop; d['hz'] = -JOINT['Hips'][2] - 0.02 + 0.02 * math.cos(2 * tau * ph)
    turn = math.cos(tau * ph)                                                     # +: the left leg in front
    d['hy'] = -7 * turn; d['hr'] = -3.2 * side; d['hp'] = 5 + 2.5 * drop
    d['cy'] = 6.5 * turn; d['cr'] = 3.0 * side; d['cp'] = 10.5 + 3 * drop + 3.5 * jolt
    d['np'] = -8 + 1.0 * drop + 0.8 * jolt; d['ny'] = 1.2 * turn; d['nr'] = 0.8 * side; d['nx'], d['nu'], d['nz'] = 0.03, -0.045, -0.02
    lag = math.cos(tau * (ph - 0.09)); q2 = (q - 0.10) % 1.0; jl = math.exp(-q2 * 5) * math.sin(q2 * 9)
    high = math.exp(-((ph - 0.27) / 0.13) ** 2)                                   # (the right knee is up: the cannon swings clear of it)
    d['by'] = -7 + 7.0 * lag - 8 * high; d['up'] = 2.5 - 3.5 * jl + 3.0 * lag; d['ry'] = 0; d['rp'] = -2 + 5 * lag; d['rr'] = -3 - 1.0 * lag - 4 * high
    d['lp'] = 0 + 15 * math.cos(tau * (ph - 0.05)); d['lr'] = -4 + 1.5 * jl + 7 * math.exp(-((ph - 0.75) / 0.13) ** 2); d['le'] = 8 - 10 * math.cos(tau * (ph - 0.12)) + 3 * jl; d['wp'] = 4 * jl
    return d


# ---- STANDING: as made, breathing
def idle(ph):
    b = 0.5 - 0.5 * math.cos(2 * math.pi * ph); c = math.sin(2 * math.pi * ph)
    return pose(hy_=-0.012 * b, cp=1.8 - 2.6 * b, hp=0.6 * b, np=-5.4 - 0.8 * b, cr=0.5 * c, up=1.2 * b, rp=-0.8 * b, rr=-1.6 * b, lr=2.2 * b, lp=-0.8 * b, le=1.5 * b, ny=0.8 * c)


IDLE = idle(0.0)
# ---- THE SHOT: up, then into it
LEVEL = BARREL_DOWN - 1.0
RAISED = pose(hx=0.02, hy_=-0.03, hz=0.0, hy=-10, cy=-4, cp=0, cr=1.0, np=-5, ny=-2, by=0, up=LEVEL + 3, rp=4, rr=-10, lp=6, lr=14, le=18)
BRACED = pose(hx=0.03, hy_=-0.145, hz=0.06, hy=-4, hp=19, cy=4, cp=24, cr=1.0, np=-9, ny=-3, nr=2.5, nx=0.03, nu=-0.055, nz=-0.035, by=0, up=LEVEL, rp=-20, rr=-24, ry=0, lp=-6, lr=2, le=26, wp=-4)
KICKED = pose(hx=0.05, hy_=-0.21, hz=-0.12, hy=-14, hp=-5, cy=-14, cp=-13, cr=2.0, np=-4, ny=-2, by=-3, up=LEVEL + 13, rp=26, rr=-14, rs=0.07, lp=14, lr=12, le=30, wp=6)
SAG = pose(hx=0.04, hy_=-0.17, hz=-0.06, hy=-17, hp=0, cy=-20, cp=-3, cr=1.0, np=-6, ny=-1, by=-14, up=14, rp=8, rr=-8, rs=0.03, lp=6, lr=8, le=16)


def aim(t):
    return track([(0.0, IDLE, None), (0.10, mix(IDLE, pose(hy_=-0.03, cp=5, cy=-26, by=-30, up=-4, lp=4, np=-3), 1.0), ease), (0.42, RAISED, lambda k: out_(k, 2.4)), (0.50, RAISED, ease), (0.92, BRACED, ease), (1.0, BRACED, ease)], t)


def fire(t):
    return track([(0.0, BRACED, None), (0.10, KICKED, lambda k: out_(k, 1.7)), (0.18, mix(KICKED, BRACED, 0.06), ease), (0.42, SAG, ease), (0.7, IDLE, ease)], t)


# ---- THE FALL: the hit, the knees go, he comes down on his back
HIT = pose(hy_=-0.06, hz=-0.07, hp=-8, cp=-20, cy=-14, np=-6, up=14, by=-24, rr=-10, rp=-5, lp=-10, lr=14, le=10)
BUCK = pose(hy_=-0.36, hz=-0.22, hp=-24, hy=-12, cp=-26, cy=-10, np=-8, nr=-3, up=8, by=-30, rr=-18, rp=-8, lp=-14, lr=20, le=16, Ro=10, Lo=6)
FALL = pose(hy_=-0.62, hz=-0.42, hp=-56, hy=-8, cp=-58, cy=-6, np=-42, nr=-6, nt=-6, up=20, by=-26, rr=-20, rp=-18, lp=-22, lr=20, le=24, Lz=0.06, Rz=0.08, La=6, Ra=14, Lp=-14, Rp=-30, Ro=24, Lo=14, Rr=14, Lr=10)
DOWN = pose(hy_=-0.75, hz=-0.52, hp=-88, hy=-3, hr=0, cp=-91, cy=-7, np=-112, ny=-2, nr=-7, nt=-10, nz=-0.05, nu=-0.05, up=36, by=-22, rr=-14, rp=10, lp=15, lr=13, le=-6, wp=8, wr=0,
            La=8, Lx=-0.12, Lz=0.4, Lp=-74, Lr=30, Lo=24, Ra=22, Rx=-0.12, Rz=0.4, Rp=-70, Rr=48, Ro=46)
REACH = 0.993
BEND = {'L': 15.0, 'R': 24.0}                                                   # deg: the knees of the fallen body
SPINE_, ARM_, GUN_ = ('Hips', 'Spine', 'Chest', 'ThighL', 'ThighR'), ('ForeArmL', 'HandL'), ('Cannon',)
LIMBS = [k for k in KEYS if k[0] in 'nulrw' or k in ('by', 'br')]                # the head, the arms, the cannon: they come down after the body


def lowest(d, V, bones):
    """how low these bones' own vertices reach in a pose (m)"""
    G, _ = solve(d); return min(float((V[b] @ G[b][1, :3] + G[b][1, 3]).min()) for b in bones)


def half(lo, hi, over):
    """the edge between lo (over) and hi (not)"""
    for _ in range(24):
        m = (lo + hi) / 2
        if over(m): lo = m
        else: hi = m
    return lo


def landed(V):
    """DOWN, laid on the roof: hips, upper back, heels, the left arm, the cannon and the head each touch it, none goes through"""
    d = dict(DOWN); lean = d['cp'] - d['hp']; ts = lambda h: dict(d, hp=h, cp=h + lean)
    d = ts(half(-75.0, -105.0, lambda h: lowest(ts(h), V, ('Hips',)) < lowest(ts(h), V, ('Chest',))))
    for _ in range(3):
        d['hy_'] += 0.003 - lowest(d, V, SPINE_)
        for f in 'LR':
            d[f + 'y'] += 0.003 - lowest(d, V, ('Foot' + f, 'Toe' + f)); reach = math.cos(math.radians(BEND[f] / 2))
            d[f + 'z'] = half(0.0, 0.9, lambda z: leg(f, solve(d)[0]['Hips'], dict(d, **{f + 'z': z}))[1] < reach)
    for key, bones, lo, hi in (('lp', ARM_, -20.0, 60.0), ('rp', GUN_, -20.0, 60.0), ('np', ('Head',), d['cp'], d['cp'] - 25.0)):
        d[key] = half(lo, hi, lambda a: lowest(dict(d, **{key: a}), V, bones) > 0.003)
    return d


def death(t, V, E):
    """E = where he comes to lie (`landed`): the body hits at 0.6 s and heaves once, the cannon, the arm and the head come down after it"""
    fall = [(0.0, IDLE, None), (0.10, HIT, lambda k: out_(k, 1.6)), (0.28, BUCK, lambda k: in_(k, 1.4)), (0.44, FALL, lambda k: k)]
    late = dict(E, np=E['np'] + 24, nt=E['nt'] * 0.4, nr=E['nr'] * 0.4, lp=E['lp'] - 20, lr=E['lr'] + 6, le=E['le'] + 12, rp=E['rp'] - 16, rr=E['rr'] - 4, up=E['up'] - 6)
    heave = dict(E, hy_=E['hy_'] + 0.085, hp=E['hp'] + 2, cp=E['cp'] + 4)
    bump = dict(E, np=E['np'] + 5, lp=E['lp'] - 5, rp=E['rp'] - 4)
    body = track(fall + [(0.60, E, lambda k: in_(k, 1.5)), (0.69, heave, lambda k: out_(k, 2)), (0.80, E, lambda k: in_(k, 2)), (1.0, E, ease)], t)
    limb = track(fall + [(0.60, late, lambda k: in_(k, 1.3)), (0.73, E, lambda k: in_(k, 1.6)), (0.79, bump, lambda k: out_(k, 2)), (0.87, E, lambda k: in_(k, 2)), (1.0, E, ease)], t)
    plant = dict(E, Lp=-30.0, Lz=0.16, Ly=0.0, Lx=E['Lx'] * 0.5, Lr=8.0, Lo=16.0)   # (the left heel stays where it is, the sole low over the roof, until the hips are down; then that leg slides out)
    left = track(fall + [(0.60, plant, lambda k: k), (0.76, E, ease), (1.0, E, ease)], t)
    d = {k: limb[k] if k in LIMBS else left[k] if k[0] == 'L' else body[k] for k in KEYS}
    low = lowest(d, V, SPINE_ + ('PadL', 'PadR'))
    if low < 0: d['hy_'] -= low
    for f in 'LR':
        for _ in range(40):   # (a leg never pulled straight: its heel drags along)
            if leg(f, solve(d)[0]['Hips'], d)[1] < REACH: break
            d[f + 'z'] -= 0.01
        low = lowest(d, V, ('Foot' + f, 'Toe' + f)); d[f + 'y'] -= min(low, 0.0)
    for key, bones in (('lp', ARM_), ('rp', GUN_), ('np', ('Head',))):
        for _ in range(80):
            if lowest(d, V, bones) >= -0.001: break
            d[key] += 1.0 if key == 'np' else -1.0
    return d


CLIPS = [('walk', walk, True, WALK['len'], None), ('idle', idle, True, 2.4, 5), ('aim', aim, False, 1.0, None), ('fire', fire, False, 0.7, None), ('death', death, False, 1.0, None)]


# ---------------------------------------------------------------- THE BUILD
def build(ctx):
    M, j, bn, kit, fps = ctx['M'], ctx['j'], ctx['bn'], ctx['kit'], ctx['fps']; lines = []
    P, UV, F, rep = seal(M['P'], M['UV'], M['F'])
    lines.append(f"cracks: {rep['before']} open edges -> {rep['left']} ({rep['welded']} vertices welded across a slit, {rep['split']} T-junctions put in their edge, {rep['flaps']} doubled faces out, {rep['filled']} small gaps filled)"); assert rep['left'] == 0, 'a crack is still open'
    X, inv = positions(P); T = inv[F]
    img = np.asarray(kit['image_of'](j, bn, j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']), np.float64) / 255.0; H, Wd = img.shape[:2]
    lum = np.zeros(len(F)); n = 0
    for a in range(5):
        for b in range(5 - a):
            w = np.array([a + 0.5, b + 0.5, 5 - a - b]); w /= w.sum(); u = (UV[F] * w[None, :, None]).sum(1); n += 1
            lum += img[np.clip((u[:, 1] * H).astype(int), 0, H - 1), np.clip((u[:, 0] * Wd).astype(int), 0, Wd - 1)].mean(1)
    lum /= n
    names, L, _ = pieces(X, T, lum); light = img.mean(2); Uc, n = repaint(UV[F], light); lines.append(f'{n} faces of the pale streak in the left collar take the plain cloth')
    X, T, Uc, L, n = cut(X, T, Uc, L, names, lum, light); lines.append(f'the head, the gun arm + the knee caps cut free, every hole plugged: {n} faces'); _, area, _ = face_frame(X, T)
    W, part = skin(X, T, names, L, area); Ji, Wi = quantize(W)
    bare = np.array([names[i] in ('head', 'armL', 'armR') + SOFT for i in L]); C = normals(X, T, bare)
    pc = T.reshape(-1); flat = np.arange(len(pc)).reshape(-1, 3)
    _, ui = np.unique(np.round(np.hstack([X[pc], Uc.reshape(-1, 2)]), 5), axis=0, return_inverse=True); ui = ui.reshape(-1); UU = np.zeros((ui.max() + 1, 2)); UU[ui] = Uc.reshape(-1, 2); UU = inset(UU, ui[flat], light)
    out = dict(P=X[pc], N=C.reshape(-1, 3), UV=UU[ui], F=flat, COL=None, PAINT=np.zeros(len(pc), np.int64), J=Ji[pc], W=Wi[pc], PART=part[pc].astype(np.uint8), textured=True)
    # the poses
    rows, clips = [], {}; far = 0; one = W.argmax(1); V = {b: X[(part > 0) & (one == i)] for i, b in enumerate(BONES)}; end = landed(V); far2 = 0
    for name, fn, loop, ln, rate in CLIPS:
        r = rate or fps; frames = int(round(ln * r)) + (0 if loop else 1); clips[name] = dict(row=len(rows), frames=frames, len=ln, loop=loop)
        if name == 'walk': clips[name]['speed'] = WALK['speed']
        prev = None
        for f in range(frames + 1):
            t = (f % frames) / frames if loop else min(f, frames - 1) / (frames - 1) * ln
            G, reach = solve(fn(t, V, end) if fn is death else fn(t)); row = np.zeros((len(BONES), 8))
            if fn is death: far2 = max(far2, reach)
            else: far = max(far, reach)
            for b, bnm in enumerate(BONES):
                q = quat(G[bnm][:3, :3])
                if prev is not None and q @ prev[b, :4] < 0: q = -q
                row[b, :4] = q; row[b, 4:7] = G[bnm][:3, 3]
            rows.append(row); prev = row
    # THE PROMISES
    poses = np.array(rows); hi = Wi.max(1)
    assert (Wi.sum(1) == 255).all() and (hi[part > 0] == 255).all(), 'a plate on two bones'
    assert set(part) == set(range(len(PARTS) + 1)), 'a part without a vertex'
    assert (part[np.unique(T[L == names.index('head')])] == 1 + PARTS.index('head')).all(), 'the head is not whole'
    assert far2 < 0.997 and far < 0.97, f'a leg locked straight ({far:.3f}, fallen {far2:.3f})'
    low, k = 9.0, 0
    for name, c_ in clips.items():
        for f in range(c_['frames']):
            r_ = poses[c_['row'] + f]; y = min(float((V[b] @ unquat(r_[i, :4])[1] + r_[i, 5]).min()) for i, b in enumerate(BONES) if len(V[b]))
            low = min(low, y); assert y > -0.02, f'{name}, frame {f}: {-y:.3f} m under the roof'
    G, _ = solve(aim(1.0)); mz = (G['Cannon'] @ np.append(MOUTH, 1))[:3]; dr = G['Cannon'][:3, :3] @ BARREL; off = math.degrees(math.acos(min(1.0, float(dr[2]))))
    assert off < 2.0 and 1.2 < mz[1] < 1.6 and mz[0] < -0.4, f'the barrel at the shot: {off:.1f} deg off, {mz}'
    lines.append(f'{len(PARTS)} rigid parts on {len(BONES)} bones: {int((part > 0).sum())} of {len(part)} points whole on one bone, the rest blended')
    lines.append(f'the legs reach {far:.3f} of their length at most; the lowest point of any frame {low * 1000:.0f} mm; at the shot the mouth is at ({mz[0]:.2f}, {mz[1]:.2f}, {mz[2]:.2f}) m, {off:.1f} deg off +z')
    return dict(M=out, bones=BONES, poses=poses, clips=clips, parts=PARTS, muzzle=dict(bone='Cannon', p=[round(float(x), 4) for x in MOUTH], d=[round(float(x), 5) for x in BARREL]), lines=lines)
