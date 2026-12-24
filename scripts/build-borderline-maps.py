#!/usr/bin/env python3
"""BORDERLINE — THE MAP BAKE (docs/borderline.md "THE MAPS"): Natural Earth's borders + two NASA pictures → the small files the page loads. Everything that is a SHAPE is
built here; the page only copies numbers to the GPU.

    python -P -E scripts/build-borderline-maps.py [--out=<folder>]

  the sources (never in git): <NS_ART_SRC>\\borderline\\raw — ne_10m_admin_0_countries.geojson + ne_10m_populated_places.geojson (Natural Earth 5.1.2), lights.jpg (Black Marble 2016),
  topo.jpg (GEBCO_08), gn\\cities15000.txt (GeoNames: ONLY the second opinion on every city's place — nothing of it ships)

  world.bin       every border of the globe as thin polylines, light (what space shows)
  world-id.png    2048 × 1024 equirectangular, one byte a texel: WHICH country (0 = the sea)
  lights.webp     the city lights (land only) · relief.webp  the hills as light + shade (128 = flat)
  c/<key>.bin     one stop: the sharp borders around it + its raised block (top, walls, rim) — in a frame of its own, so 16 bits are plenty
  c/<key>-id.png  the same "which country" close up (looking straight down on the stop) · c/<key>-sdf.png  the distance from its own border (128 = the border)
  maps.json       the names, the label places, the cities, each stop's frame · manifest.json  bytes + sha256

ONE TOPOLOGY: the polygons are cut into shared arcs first (a border two countries share is ONE arc, thinned ONCE), so neighbours never gap or overlap and no border is drawn twice.
DETERMINISTIC: a re-run writes byte-identical files.
"""
import sys, os, io, json, math, heapq, hashlib, struct
import numpy as np
from PIL import Image, ImageDraw
sys.stdout.reconfigure(encoding='utf-8')
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('art_src', os.path.join(HERE, 'art_src.py')); art_src = _ilu.module_from_spec(_s); _s.loader.exec_module(art_src)
OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
SRC = os.path.join(art_src.source_dir('borderline', None), 'raw')
OUT = os.path.abspath(OPT['out']) if 'out' in OPT else os.path.join(ROOT, 'assets', 'borderline')
raw = lambda n: art_src.need(os.path.join(SRC, n))
D2R = math.pi / 180

# ---- WHAT IS MERGED (the owner: Somaliland → Somalia, Northern Cyprus → Cyprus; the slivers that belong to the same two islands / bases go with them)
MERGE = {'SOL': 'SOM', 'CYN': 'CYP', 'CNM': 'CYP', 'ESB': 'CYP', 'WSB': 'CYP', 'KAB': 'KAZ', 'USG': 'CUB', 'BRI': 'BRA'}
DROP = {'BJN', 'SER', 'SCR', 'PGA', 'CLP', 'CSI', 'ATC', 'UMI'}   # (reefs + banks: nothing to see)
NAMES = {'TCD': 'Chad', 'KOR': 'South Korea', 'PRK': 'North Korea', 'RUS': 'Russia', 'LAO': 'Laos', 'BRN': 'Brunei', 'CPV': 'Cape Verde', 'SWZ': 'Eswatini', 'GMB': 'Gambia'}
# ---- THE STOPS: key → code; `frame` = the parts the camera frames + the block raises (lon0, lat0, lon1, lat1): the far islands stay on the map, not in the picture
STOPS = {
    'australia': ('AUS', (112, -44.5, 155, -9)), 'brazil': ('BRA', (-75, -35, -33, 6)), 'chad': ('TCD', None), 'chile': ('CHL', (-77, -57, -65, -16)), 'japan': ('JPN', (128.5, 30, 147, 46)),
    'mongolia': ('MNG', None), 'nepal': ('NPL', None), 'norway': ('NOR', (3, 57, 32, 72)), 'qatar': ('QAT', None), 'rwanda': ('RWA', None), 'slovenia': ('SVN', None), 'turkey': ('TUR', None)}
# ---- THE CITIES: the name on the button → (country, Natural Earth's own name, GeoNames' name)
CITIES = {
    'Canberra': 'AUS', 'Sydney': 'AUS', 'Melbourne': 'AUS', 'Perth': 'AUS', 'Brasília': 'BRA', 'Rio de Janeiro': 'BRA', 'São Paulo': 'BRA', 'Salvador': 'BRA', 'N’Djamena': 'TCD', 'Niamey': 'NER', 'Bamako': 'MLI', 'Khartoum': 'SDN',
    'Santiago': 'CHL', 'Concepción': 'CHL', 'Lima': 'PER', 'Buenos Aires': 'ARG', 'Tokyo': 'JPN', 'Osaka': 'JPN', 'Kyoto': 'JPN', 'Seoul': 'KOR', 'Ulaanbaatar': 'MNG', 'Astana': 'KAZ', 'Almaty': 'KAZ', 'Bishkek': 'KGZ',
    'Kathmandu': 'NPL', 'Pokhara': 'NPL', 'Thimphu': 'BTN', 'Dhaka': 'BGD', 'Oslo': 'NOR', 'Bergen': 'NOR', 'Stockholm': 'SWE', 'Helsinki': 'FIN', 'Doha': 'QAT', 'Manama': 'BHR', 'Abu Dhabi': 'ARE', 'Muscat': 'OMN',
    'Kigali': 'RWA', 'Kampala': 'UGA', 'Nairobi': 'KEN', 'Lilongwe': 'MWI', 'Ljubljana': 'SVN', 'Zagreb': 'HRV', 'Bratislava': 'SVK', 'Vienna': 'AUT', 'Ankara': 'TUR', 'Istanbul': 'TUR', 'Izmir': 'TUR', 'Athens': 'GRC'}
NE_NAME = {'Astana': 'Nur-Sultan', 'N’Djamena': "N'Djamena"}
ISO2 = {'AUS': 'AU', 'BRA': 'BR', 'TCD': 'TD', 'NER': 'NE', 'MLI': 'ML', 'SDN': 'SD', 'CHL': 'CL', 'PER': 'PE', 'ARG': 'AR', 'JPN': 'JP', 'KOR': 'KR', 'MNG': 'MN', 'KAZ': 'KZ', 'KGZ': 'KG', 'NPL': 'NP', 'BTN': 'BT', 'BGD': 'BD', 'NOR': 'NO',
        'SWE': 'SE', 'FIN': 'FI', 'QAT': 'QA', 'BHR': 'BH', 'ARE': 'AE', 'OMN': 'OM', 'RWA': 'RW', 'UGA': 'UG', 'KEN': 'KE', 'MWI': 'MW', 'SVN': 'SI', 'HRV': 'HR', 'SVK': 'SK', 'AUT': 'AT', 'TUR': 'TR', 'GRC': 'GR'}

files = {}
def put(name, data): files[name] = data
def png(a):
    b = io.BytesIO(); Image.fromarray(a, 'L').save(b, 'PNG', optimize=True); return b.getvalue()
def xyz(lon, lat):
    lon, lat = np.asarray(lon, float) * D2R, np.asarray(lat, float) * D2R
    return np.stack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)], -1)
def fold(s):
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFD', s.replace('ı', 'i')) if unicodedata.category(c) != 'Mn').lower().replace('’', "'")

# ================================================================== the countries → rings of shared arcs
feats = json.load(open(raw('ne_10m_admin_0_countries.geojson'), encoding='utf8'))['features']
prop = {f['properties']['ADM0_A3']: f['properties'] for f in feats}
codes = sorted({MERGE.get(c, c) for c in prop} - DROP)
assert len(codes) < 255
ID = {c: i + 1 for i, c in enumerate(codes)}
Q = 1e5
edges = {}      # (a directed edge a → b) → its country: a border inside a merged country has both ways with the SAME id and is no border at all
polys = []      # [id, [ring, …]] — a ring = a list of integer points, closed without its repeat
for f in feats:
    c = f['properties']['ADM0_A3']
    if c in DROP: continue
    g = f['geometry']
    for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        rings = []
        for r in p:
            pts = []
            for x, y in r:
                k = (int(round(x * Q)), int(round(y * Q)))
                if not pts or pts[-1] != k: pts.append(k)
            if len(pts) > 1 and pts[0] == pts[-1]: pts.pop()
            if len(pts) >= 3: rings.append(pts)
        if rings: polys.append((ID[MERGE.get(c, c)], rings))

pairs = {}
for _, rings in polys:
    for r in rings:
        n = len(r)
        for i in range(n):
            a, b = r[i - 1], r[(i + 1) % n]
            pairs.setdefault(r[i], set()).add((a, b) if a < b else (b, a))
junction = {k for k, s in pairs.items() if len(s) > 1}
arcs, arc_at, arc_ids = [], {}, []
ring_arcs = []   # one row a ring: (id, polygon, hole?, [arc index, ~index when it runs backwards])
for pi, (cid, rings) in enumerate(polys):
    for ri, r in enumerate(rings):
        js = [i for i, k in enumerate(r) if k in junction]
        s = js[0] if js else r.index(min(r))
        r = r[s:] + r[:s]
        cut = [i for i, k in enumerate(r) if k in junction] or [0]
        row = []
        for u, i in enumerate(cut):
            j = cut[u + 1] if u + 1 < len(cut) else len(r)
            a = tuple(r[i:j]) + ((r[j % len(r)],))
            back = a[::-1]
            if a in arc_at: t = arc_at[a]
            elif back in arc_at: t = ~arc_at[back]
            else: t = arc_at[a] = len(arcs); arcs.append(a); arc_ids.append(set())
            arc_ids[t if t >= 0 else ~t].add((cid, pi)); row.append(t)
        ring_arcs.append((cid, pi, ri > 0, row))
print(f'{len(polys)} polygons, {len(arcs)} arcs, {sum(map(len, arcs))} points')

def edge_of_map(p, q): return (abs(p[0]) >= 179.99 * Q and abs(q[0]) >= 179.99 * Q) or (p[1] <= -89.9 * Q and q[1] <= -89.9 * Q)
def sides(i):
    s = sorted({c for c, _ in arc_ids[i]})
    if len(s) == 1 and len(arc_ids[i]) > 1: return None       # (both sides one country: a merged border)
    return (s[0], s[1] if len(s) > 1 else 0)
SIDES = [sides(i) for i in range(len(arcs))]

# ---- THE THINNING (Visvalingam): every point's weight = the area it adds, in square degrees AT ITS LATITUDE; an arc's two ends always stay
def weigh(a):
    n = len(a); w = [math.inf] * n
    if n < 3: return w
    k = math.cos(min(85.0, abs(a[n // 2][1] / Q)) * D2R); X = [p[0] / Q * k for p in a]; Y = [p[1] / Q for p in a]
    prev, nxt = list(range(-1, n - 1)), list(range(1, n + 1))
    area = lambda i: abs((X[nxt[i]] - X[prev[i]]) * (Y[i] - Y[prev[i]]) - (X[i] - X[prev[i]]) * (Y[nxt[i]] - Y[prev[i]])) / 2
    cur = [0.0] * n; h = []
    for i in range(1, n - 1): cur[i] = area(i); h.append((cur[i], i))
    heapq.heapify(h); done = [False] * n; top = 0.0
    while h:
        v, i = heapq.heappop(h)
        if done[i] or v != cur[i]: continue
        done[i] = True; top = max(top, v); w[i] = top
        p, q = prev[i], nxt[i]; nxt[p] = q; prev[q] = p
        for j in (p, q):
            if 0 < j < n - 1: cur[j] = area(j); heapq.heappush(h, (cur[j], j))
    return w
WEIGHT = [weigh(a) for a in arcs]

ring_pts = {}
def ring_of(row, tol):
    out = []
    for t in row:
        i = t if t >= 0 else ~t; key = (i, tol)
        if key not in ring_pts: ring_pts[key] = [p for p, w in zip(arcs[i], WEIGHT[i]) if w >= tol]
        a = ring_pts[key]; out += (a if t >= 0 else a[::-1])[:-1]
    return out
def area_deg(r):
    if len(r) < 3: return 0.0
    k = math.cos(min(85.0, abs(sum(p[1] for p in r) / len(r) / Q)) * D2R); s = 0
    for i in range(len(r)): s += r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]
    return abs(s) / 2 / Q / Q * k
RING_AREA = [area_deg(ring_of(row, 0)) for *_, row in ring_arcs]
BIGGEST = {}
for (cid, *_), a in zip(ring_arcs, RING_AREA): BIGGEST[cid] = max(BIGGEST.get(cid, 0), a)

def lines(tol, min_area, step, keep=None):
    """the borders at one level → [(points n × 3 on the unit sphere, side a, side b)]: thinned, never a chord longer than `step` degrees, no line along the map's own edge"""
    use = {}
    for (cid, pi, hole, row), a in zip(ring_arcs, RING_AREA):
        if a >= min_area or a == BIGGEST[cid]:
            for t in row: use[t if t >= 0 else ~t] = 1
    out, drawn = [], set()      # (a sliver thinned down to nothing leaves two lines on one place: only the first is drawn)
    for i in sorted(use):
        if SIDES[i] is None: continue
        a = [p for p, w in zip(arcs[i], WEIGHT[i]) if w >= tol]
        runs, run = [], [a[0]]
        for p, q in zip(a, a[1:]):
            twice = (min(p, q), max(p, q)) in drawn; drawn.add((min(p, q), max(p, q)))
            if twice or edge_of_map(p, q):
                if len(run) > 1: runs.append(run)
                run = [q]; continue
            m = max(1, math.ceil(max(abs(q[0] - p[0]) * math.cos((p[1] + q[1]) / 2 / Q * D2R), abs(q[1] - p[1])) / Q / step))
            for j in range(1, m + 1): run.append((p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m))
        if len(run) > 1: runs.append(run)
        for r in runs:
            P = xyz([p[0] / Q for p in r], [p[1] / Q for p in r])
            if keep is None: out.append((P, *SIDES[i])); continue
            ok = P @ keep[0] >= keep[1]; ok = ok | np.roll(ok, 1) | np.roll(ok, -1)      # (one point past the rim: a line leaves the disc, never stops short of it)
            j = 0
            while j < len(P):
                if not ok[j]: j += 1; continue
                e = j
                while e < len(P) and ok[e]: e += 1
                if e - j > 1: out.append((P[j:e], *SIDES[i]))
                j = e
    return out

def pack_lines(L, C, S):
    """→ int16 points (x, y, z in the frame of C, S to 32767) + one row an arc: how many points, its two sides"""
    P = np.concatenate([(p - C) / S for p, *_ in L]); assert np.abs(P).max() <= 1.0001
    q = np.clip(np.round(P * 32767), -32767, 32767).astype('<i2')
    return q.tobytes(), struct.pack(f'<{len(L) * 2}H', *[v for p, a, b in L for v in (len(p), a | b << 8)]), len(P)

def binfile(head, parts):
    """a file = its header (JSON, padded) + the parts one after another, each on a 4-byte line; the header says where"""
    body, at = b'', {}
    for k, b in parts: at[k] = [len(body), len(b)]; body += b + b'\0' * (-len(b) % 4)
    h = json.dumps({**head, 'at': at}, separators=(',', ':'), ensure_ascii=False).encode(); h += b' ' * (-len(h) % 4)
    return struct.pack('<4sI', b'BL01', len(h)) + h + body

# ================================================================== the whole globe
W = lines(0.011, 0.07, 2.5)
b, t, n = pack_lines(W, np.zeros(3), 1.0)
put('world.bin', binfile({'points': n, 'arcs': len(W)}, [('p', b), ('a', t)]))
print(f'the globe: {n} points, {len(W)} lines')
BY_POLY = {}
for (cid, pi, hole, row), a in zip(ring_arcs, RING_AREA): BY_POLY.setdefault((pi, cid), []).append((hole, row, a))

w, h = 2048, 1024
im = Image.new('L', (w, h), 0)
order = sorted(BY_POLY.items(), key=lambda kv: -max(r[2] for r in kv[1]))      # (the big ones first: an enclave lands on top of its hole)
class Pen:
    """PIL's polygon, a ring thinned to less than a triangle left out"""
    def __init__(self, im): self.d = ImageDraw.Draw(im)
    def polygon(self, xy, fill):
        if len(xy) >= 3: self.d.polygon(xy, fill=fill)
px = lambda r: [((p[0] / Q + 180) / 360 * w - 0.5, (90 - p[1] / Q) / 180 * h - 0.5) for p in r]
dr = Pen(im)
for (pi, cid), rings in order:
    if max(r[2] for r in rings) < 0.004: continue
    for hole, row, a in rings:
        if not hole: dr.polygon(px(ring_of(row, 0.0005)), fill=cid)
WORLD_ID = np.array(im)
# (a hole with nobody in it is water: the Caspian; a hole with a country in it was painted by that country)
im2 = Image.new('L', (w, h), 0); d2 = Pen(im2)
for (pi, cid), rings in order:
    for hole, row, a in rings:
        if hole and all(SIDES[t if t >= 0 else ~t] is not None and SIDES[t if t >= 0 else ~t][1] == 0 for t in row): d2.polygon(px(ring_of(row, 0.0005)), fill=1)
WORLD_ID[np.array(im2) > 0] = 0
put('world-id.png', png(WORLD_ID))

# ---- the two pictures
L = np.asarray(Image.open(raw('lights.jpg')).convert('L').resize((w, h), Image.BOX), float) / 255
land = np.asarray(Image.fromarray((WORLD_ID > 0).astype(np.uint8) * 255).resize((w, h)), float) / 255
v = np.clip((L - 0.1) / 0.8, 0, 1) ** 0.75 * land
v[-int(h * 0.17):] = 0; v[:int(h * 0.06)] = 0      # (the ice is bright by moonlight, not by cities)
grl = WORLD_ID == ID['GRL']; v[grl] = 0
b = io.BytesIO(); Image.fromarray((v * 255).round().astype(np.uint8)).convert('RGB').save(b, 'WEBP', quality=74, method=6); put('lights.webp', b.getvalue())
T = np.asarray(Image.open(raw('topo.jpg')).convert('L').resize((w, h), Image.BOX), float) / 255
gx, gy = (np.roll(T, -1, 1) - np.roll(T, 1, 1)), (np.vstack([T[1:], T[-1:]]) - np.vstack([T[:1], T[:-1]]))
s = np.clip((-gx - gy) * 2.6, -1, 1)
b = io.BytesIO(); Image.fromarray((128 + s * 127).round().astype(np.uint8)).resize((1024, 512), Image.BOX).convert('RGB').save(b, 'WEBP', quality=60, method=6); put('relief.webp', b.getvalue())

# ================================================================== one stop
def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
def ears(P):
    """a simple ring (counter-clockwise, 2D) → its triangles (ear clipping, the plumpest ear among the next few: no needles)"""
    n = len(P); idx = list(range(n)); out = []; A = np.asarray(P)
    guard = 0
    while len(idx) > 3 and guard < 4 * n:
        best, bi = -1, -1; m = len(idx); X = A[idx]
        prev, nxt = np.roll(X, 1, 0), np.roll(X, -1, 0)
        cr = (X[:, 0] - prev[:, 0]) * (nxt[:, 1] - prev[:, 1]) - (X[:, 1] - prev[:, 1]) * (nxt[:, 0] - prev[:, 0])
        l2 = ((X - prev) ** 2).sum(1) + ((nxt - X) ** 2).sum(1) + ((nxt - prev) ** 2).sum(1)
        q = np.where(cr > 0, cr / np.maximum(l2, 1e-30), -1); reflex = X[cr <= 0]
        for i in np.argsort(-q, kind='stable'):
            if q[i] <= 0: break
            a, b_, c = prev[i], X[i], nxt[i]
            if len(reflex):
                r = reflex
                s1 = (b_[0] - a[0]) * (r[:, 1] - a[1]) - (b_[1] - a[1]) * (r[:, 0] - a[0]); s2 = (c[0] - b_[0]) * (r[:, 1] - b_[1]) - (c[1] - b_[1]) * (r[:, 0] - b_[0]); s3 = (a[0] - c[0]) * (r[:, 1] - c[1]) - (a[1] - c[1]) * (r[:, 0] - c[0])
                same = (np.abs(r - a).sum(1) < 1e-15) | (np.abs(r - b_).sum(1) < 1e-15) | (np.abs(r - c).sum(1) < 1e-15)
                if ((s1 >= 0) & (s2 >= 0) & (s3 >= 0) & ~same).any(): continue
            bi = int(i); break
        if bi < 0: bi = int(np.argmax(cr))      # (a pinched ring: the least bad)
        out.append((idx[bi - 1], idx[bi], idx[(bi + 1) % m])); idx.pop(bi); guard += 1
    out.append(tuple(idx)); return out

def split(V, F, most):
    """every edge longer than `most` is halved, the same for both its triangles, until none is: the block's top bends with the globe"""
    V = [v for v in V]
    while True:
        mid = {}
        def m(a, b):
            k = (a, b) if a < b else (b, a)
            if k not in mid:
                if np.linalg.norm(V[a] - V[b]) <= most: mid[k] = -1
                else: v = V[a] + V[b]; V.append(v / np.linalg.norm(v)); mid[k] = len(V) - 1
            return mid[k]
        G = []
        for a, b_, c in F:
            x, y, z = m(a, b_), m(b_, c), m(c, a); k = (x >= 0) + (y >= 0) + (z >= 0)
            if k == 0: G.append((a, b_, c))
            elif k == 3: G += [(a, x, z), (x, b_, y), (z, y, c), (x, y, z)]
            elif k == 1:
                if x >= 0: G += [(a, x, c), (x, b_, c)]
                elif y >= 0: G += [(a, b_, y), (a, y, c)]
                else: G += [(a, b_, z), (z, b_, c)]
            elif x < 0: G += [(a, b_, y), (a, y, z), (z, y, c)]
            elif y < 0: G += [(b_, c, z), (b_, z, x), (x, z, a)]
            else: G += [(c, a, x), (c, x, y), (y, x, b_)]
        if len(G) == len(F): return V, F
        F = G

def edt(inside):
    """how far every texel is from the shape's edge, in texels (+ inside, − outside): the two passes of the exact transform, in numpy"""
    def d2(m):
        n0, n1 = m.shape; INF = 1e9; f = np.where(m, 0.0, INF); ii = np.arange(n0)
        g = np.min(f[None, :, :] + ((ii[:, None] - ii[None, :]) ** 2)[:, :, None], 1); jj = np.arange(n1)
        return np.stack([np.min(g[r][None, :] + (jj[:, None] - jj[None, :]) ** 2, 1) for r in range(n0)])
    return np.sqrt(d2(~inside)) - np.sqrt(d2(inside))

meta = {}
def stop(key, code, box):
    cid = ID[code]
    inbox = lambda r: box is None or (box[0] <= sum(p[0] for p in r) / len(r) / Q <= box[2] and box[1] <= sum(p[1] for p in r) / len(r) / Q <= box[3])
    own = [(ring_of(row, 0), a, row) for (c, pi, hole, row), a in zip(ring_arcs, RING_AREA) if c == cid and not hole]
    own = [o for o in own if inbox(o[0])]; big = max(a for _, a, _ in own)
    main = [o for o in own if o[1] >= big * 0.035]
    P = np.concatenate([xyz([p[0] / Q for p in r], [p[1] / Q for p in r]) for r, *_ in main])
    # the middle of the smallest circle round it (Badoiu + Clarkson: walk to the farthest point, less each time)
    c = P.mean(0); c /= np.linalg.norm(c)
    for i in range(1, 400): c = c + (P[np.argmin(P @ c)] - c) / (i + 1); c /= np.linalg.norm(c)
    R = math.acos(min(1, float((P @ c).min())))                       # (the country's own radius, radians)
    E = np.cross([0, 1, 0], c); E /= np.linalg.norm(E); N = np.cross(c, E)
    ppd = 620 / max(2 * R / D2R, 1.9)                                  # (device pixels a degree when the camera stands there)
    tol = (1.1 / ppd) ** 2; reach = min(max(R * 2.3, 5.5 * D2R), 44 * D2R)
    # -- the sharp borders
    Ls = lines(tol, (4 / ppd) ** 2, 1.6, keep=(c, math.cos(reach)))
    S = max(float(np.abs(p - c).max()) for p, *_ in Ls) * 1.0001
    lp, la, n = pack_lines(Ls, c, S)
    # -- which country, looking straight down (orthographic: two dot products in the shader)
    side = 1024; ext = math.sin(reach)
    im = Image.new('L', (side, side), 0); dr = Pen(im); wat = Image.new('L', (side, side), 0); dw = Pen(wat)
    def flat(r):
        q = xyz([p[0] / Q for p in r], [p[1] / Q for p in r]); z = q @ c; xy = np.stack([q @ E, q @ N], -1)
        far = z < 0.05; k = np.linalg.norm(xy, axis=1); xy[far] = xy[far] / np.maximum(k[far], 1e-9)[:, None] * 1.4      # (what is round the back is pushed out past the rim)
        return z, xy
    pix = lambda xy: [((x / ext + 1) / 2 * side - 0.5, (1 - y / ext) / 2 * side - 0.5) for x, y in xy]
    near = []
    for (pi, cc), rings in order:
        if max(r[2] for r in rings) < (2 / ppd) ** 2: continue
        for hole, row, a in rings:
            rp = ring_of(row, tol / 4)
            if len(rp) < 3: continue
            z, xy = flat(rp)
            if z.max() < 0.05: continue
            if not hole: dr.polygon(pix(xy), fill=cc)
            elif all(SIDES[t if t >= 0 else ~t] is not None and SIDES[t if t >= 0 else ~t][1] == 0 for t in row): dw.polygon(pix(xy), fill=1)
    ids = np.array(im); ids[np.array(wat) > 0] = 0
    put(f'c/{key}-id.png', png(ids))
    # -- the block: every part of it that can be seen
    parts = [(ring_of(row, tol), a) for r, a, row in own if a >= (15 / ppd) ** 2]
    parts = [p for p in parts if len(p[0]) >= 3]
    bs = math.sin(min(R * 1.75, 1.2))                                  # (the distance picture reaches past the shape: the glow on the ground)
    cap_v, cap_f, wall, rim, sd = [], [], [], [], 384
    im = Image.new('L', (sd, sd), 0); dr = ImageDraw.Draw(im); step = 1.6 * D2R
    for r, a in parts:
        z, xy = flat(r)
        if (np.roll(xy[:, 0], -1) * xy[:, 1] - xy[:, 0] * np.roll(xy[:, 1], -1)).sum() > 0: r = r[::-1]
        # (long straight borders bend with the globe too)
        d = []
        for i, p in enumerate(r):
            q = r[(i + 1) % len(r)]; m = max(1, math.ceil(max(abs(q[0] - p[0]) * math.cos(p[1] / Q * D2R), abs(q[1] - p[1])) / Q / 1.6))
            d += [(p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m) for j in range(m)]
        V3 = xyz([p[0] / Q for p in d], [p[1] / Q for p in d]); xy = np.stack([V3 @ E, V3 @ N], -1)
        dr.polygon([((x / bs + 1) / 2 * sd - 0.5, (1 - y / bs) / 2 * sd - 0.5) for x, y in xy], fill=1)
        V, F = split(list(V3), ears(xy), step * 1.05)
        o = len(cap_v); cap_v += V; cap_f += [(x + o, y + o, z_ + o) for x, y, z_ in F]; rim.append(V3)
    v = np.array(cap_v); bS = float(np.abs(v - c).max()) * 1.0001
    enc = lambda a: np.clip(np.round((a - c) / bS * 32767), -32767, 32767).astype('<i2').tobytes()
    assert len(v) < 65536
    sdf = edt(np.array(im) > 0); k = sd / 2 / bs                        # texels a unit
    small = np.asarray(Image.fromarray(sdf.astype(np.float32)).resize((192, 192), Image.BOX)); big_d = float(sdf.max())
    put(f'c/{key}-sdf.png', png((128 + np.clip(small / big_d, -1, 1) * 127).round().astype(np.uint8)))
    # -- where its name stands: the roomiest place · what the camera frames: the outline's own far points, all round
    j = np.unravel_index(np.argmax(sdf), sdf.shape); lx, ly = ((j[1] + 0.5) / sd * 2 - 1) * bs, (1 - (j[0] + 0.5) / sd * 2) * bs
    lab = c * math.sqrt(1 - lx * lx - ly * ly) + E * lx + N * ly
    xy = np.stack([P @ E, P @ N], -1); fr = sorted({int(np.argmax(xy @ np.array([math.cos(t), math.sin(t)]))) for t in np.arange(0, 2 * math.pi, math.pi / 12)})
    nb = sorted({x for s_ in SIDES if s_ and cid in s_ for x in s_ if x not in (0, cid)})
    seen, cnt = np.unique(ids[np.hypot(*np.meshgrid(np.linspace(-1, 1, side), np.linspace(-1, 1, side))) < min(1, math.sin(min(R * 1.9, 1.4)) / ext)], return_counts=True)
    if len(nb) < 2: nb = sorted({*nb, *[int(s_) for s_, q in sorted(zip(seen, cnt), key=lambda t: -t[1]) if s_ not in (0, cid)][:4]})   # (an island: who is next door across the water)
    r5 = lambda a: [round(float(x), 10) for x in a]
    head = {'key': key, 'id': cid, 'c': r5(c), 'e': r5(E), 'n': r5(N), 'r': round(R, 6), 'reach': round(reach, 6), 'ext': round(ext, 6), 'ls': S, 'bs': bS, 'sdf': round(bs, 6), 'deep': round(big_d / k, 7),
            'label': r5(lab), 'frame': [r5(P[i]) for i in fr], 'near': nb, 'points': n, 'arcs': len(Ls), 'rings': [len(r) for r in rim], 'verts': len(v), 'tris': len(cap_f)}
    put(f'c/{key}.bin', binfile(head, [('p', lp), ('a', la), ('v', enc(v)), ('f', np.array(cap_f, '<u2').tobytes()), ('r', enc(np.concatenate(rim)))]))
    meta[key] = {'code': code, 'id': cid}
    print(f'{key:10} radius {R / D2R:5.1f}°  borders {n:5} points  block {len(v):5} vertices {len(cap_f):5} triangles, {len(rim)} parts  → {(len(files[f"c/{key}.bin"]) + len(files[f"c/{key}-id.png"]) + len(files[f"c/{key}-sdf.png"])) / 1024:.0f} KB')
for key, (code, box) in STOPS.items(): stop(key, code, box)

# ================================================================== the names + the cities, each city's place checked against a second source
P = json.load(open(raw('ne_10m_populated_places.geojson'), encoding='utf8'))['features']
gn = {}
for line in open(raw(os.path.join('gn', 'cities15000.txt')), encoding='utf8'):
    f = line.split('\t')
    for k in {fold(x) for x in (f[1], f[2], *f[3].split(',')) if x}: gn.setdefault((k, f[8]), []).append((float(f[4]), float(f[5]), int(f[14] or 0)))
cities, worst = {}, (0, '')
for name, code in CITIES.items():
    want = fold(NE_NAME.get(name, name)); hit = [f['properties'] for f in P if fold(f['properties']['NAME']) == want and f['properties']['ADM0_A3'] == code]
    if not hit: sys.exit(f'{name}: not in Natural Earth')
    q = max(hit, key=lambda q: q['POP_MAX']); lat, lon = q['LATITUDE'], q['LONGITUDE']
    g = gn.get((fold(name), ISO2[code]))
    if not g: sys.exit(f'{name}: not in GeoNames')
    g = max(g, key=lambda t: t[2]); km = 6371 * math.acos(min(1, float(xyz(lon, lat) @ xyz(g[1], g[0]))))
    if km > 25: sys.exit(f'{name}: the two sources are {km:.0f} km apart')
    worst = max(worst, (km, name)); cities[name] = [code, round(lat, 4), round(lon, 4)]
print(f'{len(cities)} cities: the two sources agree, at most {worst[0]:.1f} km apart ({worst[1]})')
label = {c: [ID[c], NAMES.get(c, prop[c]['NAME_LONG'] if 'NAME_LONG' in prop[c] else prop[c]['NAME']), round(prop[c]['LABEL_Y'], 3), round(prop[c]['LABEL_X'], 3)] for c in codes}
# (the spin asks "who is under the middle of the screen": a coarse grid, one degree a cell, each row as runs)
g1 = np.array(Image.fromarray(WORLD_ID).resize((360, 180), Image.NEAREST))
rows = []
for r in g1:
    row, i = [], 0
    while i < 360:
        j = i
        while j < 360 and r[j] == r[i]: j += 1
        row += [j - i, int(r[i])]; i = j
    rows.append(row)
put('maps.json', json.dumps({'countries': label, 'cities': cities, 'stops': meta, 'grid': rows}, separators=(',', ':'), ensure_ascii=False).encode())

for name, data in files.items():
    p = os.path.join(OUT, name); os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as f: f.write(data)
man = {n: {'bytes': len(d), 'sha256': hashlib.sha256(d).hexdigest()} for n, d in sorted(files.items())}
with open(os.path.join(OUT, 'manifest.json'), 'wb') as f: f.write((json.dumps(man, indent=1) + '\n').encode())
for n in ('world.bin', 'world-id.png', 'lights.webp', 'relief.webp', 'maps.json'): print(f'{n}: {len(files[n]) / 1024:.0f} KB')
print(f'TOTAL {sum(map(len, files.values())) / 1024:.0f} KB in {len(files)} files')
