#!/usr/bin/env python3
"""BORDERLINE — THE MAP BAKE (docs/borderline.md "THE MAPS"): Natural Earth's borders + two NASA pictures → the small files the page loads. Everything that is a SHAPE is
built here; the page only copies numbers to the GPU.

    python -P -E scripts/build-borderline-maps.py [--out=<folder>] [--part=world|stops|america] [--stops=chile,japan] [--jobs=10]
    (a part writes its own files, several can run at once; --jobs: the whole bake, the countries shared out over that many processes; the manifest = what is in the folder)

  the sources (never in git): <NS_ART_SRC>\\borderline\\raw — ne_10m_admin_0_countries.geojson + ne_10m_populated_places.geojson (Natural Earth 5.1.2), lights.jpg (Black Marble 2016),
  topo.jpg (GEBCO_08), gn\\cities15000.txt (GeoNames: ONLY the second opinion on every city's place — nothing of it ships)

  world.bin       every border of the globe as thin polylines, light (what space shows)
  world-id.png    2048 × 1024 equirectangular, one byte a texel: WHICH country (0 = the sea)
  lights.webp     the city lights (land only) · relief.webp  the hills as light + shade (128 = flat)
  c/<key>.bin     ONE FILE A COUNTRY: the sharp borders around it, lighter ones as far as the country question sees, its raised block (top, walls, rim), and three small pictures in it (lossless
                  WebP): "which country" close up (id) + as far as the question sees (wide), looking straight down on it · the distance from its own border (sdf, 128 = the border)
  maps.json       the names, the label places, who is a UN member, the cities · manifest.json  bytes + sha256 · js/games/borderline/touch.js  which countries share a border (for the deal)

ONE TOPOLOGY: the polygons are cut into shared arcs first (a border two countries share is ONE arc, thinned ONCE), so neighbours never gap or overlap and no border is drawn twice.
DETERMINISTIC: a re-run writes byte-identical files.
"""
import sys, os, io, re, json, math, heapq, hashlib, struct
import numpy as np
from PIL import Image, ImageDraw
sys.stdout.reconfigure(encoding='utf-8')
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('art_src', os.path.join(HERE, 'art_src.py')); art_src = _ilu.module_from_spec(_s); _s.loader.exec_module(art_src)
OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
PART = OPT.get('part', '')
ROWS = [json.loads(m) for m in re.findall(r'^  (\[".*\]),$', open(os.path.join(ROOT, 'js', 'games', 'borderline', 'countries.js'), encoding='utf8').read(), 8)]      # (the game's own list: key, code, name, capital, countries, cities, ratings)
if 'jobs' in OPT:      # (the longest first, dealt round the processes)
    import subprocess
    n = int(OPT['jobs']); far = [a for a in sys.argv[1:] if a.startswith('--out=')]; me = [sys.executable, '-P', '-E', os.path.abspath(__file__), *far]; keys = OPT['stops'].split(',') if 'stops' in OPT else [q[0] for q in ROWS]
    runs = [subprocess.Popen([*me, '--part=stops', '--stops=' + ','.join(keys[i::n])]) for i in range(n)] + [subprocess.Popen([*me, '--part=america'])]
    bad = [q for q in [r_.wait() for r_ in runs] if q]; sys.exit(1 if bad else subprocess.call([*me, '--part=world']))
SRC = os.path.join(art_src.source_dir('borderline', None), 'raw')
OUT = os.path.abspath(OPT['out']) if 'out' in OPT else os.path.join(ROOT, 'assets', 'borderline')
raw = lambda n: art_src.need(os.path.join(SRC, n))
D2R = math.pi / 180

# ---- WHAT IS MERGED (the owner: Somaliland → Somalia, Northern Cyprus → Cyprus; the slivers that belong to the same two islands / bases go with them)
MERGE = {'SOL': 'SOM', 'CYN': 'CYP', 'CNM': 'CYP', 'ESB': 'CYP', 'WSB': 'CYP', 'KAB': 'KAZ', 'USG': 'CUB', 'BRI': 'BRA'}
DROP = {'BJN', 'SER', 'SCR', 'PGA', 'CLP', 'CSI', 'ATC', 'UMI'}   # (reefs + banks: nothing to see)
NAMES = {'BRN': 'Brunei', 'CPV': 'Cape Verde', 'SWZ': 'Eswatini', 'ISR': 'Israel', 'BHS': 'Bahamas', 'STP': 'São Tomé and Príncipe', 'FSM': 'Micronesia', **{q[1]: q[2] for q in ROWS}}
# ---- WHO IS NAMED: the 193 members of the United Nations (Natural Earth's own kinds, put right by hand); everybody else is drawn without a name
NOT_UN = {'TWN', 'VAT', 'SOL', 'CYN'}; UN_TOO = {'AUS', 'CHN', 'DNK', 'FIN', 'FRA', 'GBR', 'NLD', 'NZL', 'USA', 'CUB', 'KAZ', 'ISR'}
# ---- THE STOPS: key → (code, frame): `frame` = the parts the camera frames + the block raises (lon0, lat0, lon1, lat1): the far islands stay on the map, not in the picture
FRAME = {'australia': (112, -44.5, 155, -9), 'brazil': (-75, -35, -33, 6), 'chile': (-77, -57, -65, -16), 'japan': (128.5, 30, 147, 46), 'norway': (3, 57, 32, 72), 'unitedstates': (-125.5, 24, -66, 50), 'russia': (26, 41, 180, 82),
         'newzealand': (166, -47.6, 179, -34), 'france': (-5.6, 41, 10, 51.6), 'spain': (-10, 35.6, 4.6, 44), 'portugal': (-10, 36.5, -6, 42.5), 'netherlands': (3, 50.5, 7.5, 54), 'ecuador': (-81.5, -5.5, -75, 1.8), 'denmark': (8, 54.4, 13, 58),
         'costarica': (-86.5, 8, -82, 11.5), 'yemen': (42, 12, 54, 19.5), 'unitedkingdom': (-8.5, 49.8, 2, 59.5), 'greece': (19, 34.5, 27, 42)}
STOPS = {q[0]: (q[1], FRAME.get(q[0])) for q in ROWS}
# ---- THE CITIES: the name on the button → its country: a capital's is its own, any other belongs to the country of its line
CAPITAL = {'Mbabane': 'SWZ', 'Juba': 'SDS', 'Kingston': 'JAM', 'Honiara': 'SLB', 'Port of Spain': 'TTO', 'Manama': 'BHR', **{q[3]: q[1] for q in ROWS}}
CITIES = {}
for q in ROWS:
    for n_ in (q[3], *q[5]):
        c_ = CAPITAL.get(n_, q[1]); assert CITIES.setdefault(n_, c_) == c_, f'{n_}: in two countries'
NE_NAME = {'Astana': 'Nur-Sultan', 'N’Djamena': "N'Djamena", 'Bobo-Dioulasso': 'Bobo Dioulasso', 'Chittagong': 'Chattogram', 'Taiz': 'Taizz'}; GN_NAME = {'Washington, D.C.': 'Washington'}
PIN = {'Abu Dhabi': (24.42, 54.57)}      # (a city on an island the block is too coarse to keep: its pin stands on the shore beside it, 20 km away)
NE_CODE = {'Juba': 'SSD', 'Saint-Louis': 'MRT'}      # (its own code for South Sudan · a city on the river that is the border: Senegal's, as the second source says)
ISO2 = {}      # (from the borders' own file, below)

files = {}
def put(name, data): files[name] = data
def png(a):
    b = io.BytesIO(); Image.fromarray(a, 'L').save(b, 'PNG', optimize=True); return b.getvalue()
def webp(a):
    """the picture as it is, one number a texel (read back here and compared)"""
    b = io.BytesIO(); Image.fromarray(a, 'L').convert('RGB').save(b, 'WEBP', lossless=True, quality=100, method=6); assert (np.asarray(Image.open(io.BytesIO(b.getvalue())).convert('RGB')) == a[..., None]).all(); return b.getvalue()
def xyz(lon, lat):
    lon, lat = np.asarray(lon, float) * D2R, np.asarray(lat, float) * D2R
    return np.stack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)], -1)
def fold(s):
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFD', s.replace('ı', 'i')) if unicodedata.category(c) != 'Mn').lower().replace('’', "'")

# ================================================================== the countries → rings of shared arcs
feats = json.load(open(raw('ne_10m_admin_0_countries.geojson'), encoding='utf8'))['features']
prop = {f['properties']['ADM0_A3']: f['properties'] for f in feats}
for c, q in prop.items(): ISO2[c] = q['ISO_A2_EH'] if q['ISO_A2_EH'] != '-99' else q['ISO_A2']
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

# ---- TWO LINES AS THE UNITED NATIONS DRAW THEM (Natural Earth draws who holds the ground)
def around(r, x, y):
    c = False
    for i in range(len(r)):
        (x0, y0), (x1, y1) = r[i - 1], r[i]
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: c = not c
    return c
# CRIMEA belongs to Ukraine: its polygon changes hands (the line across the isthmus then has one country on both sides, and is none)
moved = [i for i, (c, rs) in enumerate(polys) if c == ID['RUS'] and around(rs[0], 34.1 * Q, 44.95 * Q)]; assert len(moved) == 1
polys[moved[0]] = (ID['UKR'], polys[moved[0]][1])
# WESTERN SAHARA is an area of its own, all of it: Morocco ends at 27.67° N, a straight line from the Atlantic to where the free data draws the rest of it (8.82° W, on to Algeria)
corner = max((p for c, rs in polys if c == ID['SAH'] for p in rs[0]), key=lambda p: p[1]); assert abs(corner[0] / Q + 8.667) < 0.2 and abs(corner[1] / Q - 27.667) < 0.02, corner
mi = [i for i, (c, rs) in enumerate(polys) if c == ID['MAR'] and corner in rs[0]]; assert len(mi) == 1 and len(polys[mi[0]][1]) == 1
mr = polys[mi[0]][1][0]; k = mr.index(corner); mr = mr[k:] + mr[:k]; west = [i for i in range(1, len(mr) - 1) if (mr[i][1] > corner[1]) != (mr[i + 1][1] > corner[1]) and mr[i][0] < -12 * Q]; assert len(west) == 1, west
i = west[0]; a, b = mr[i], mr[i + 1]; sea = (int(round(a[0] + (b[0] - a[0]) * (corner[1] - a[1]) / (b[1] - a[1]))), corner[1]); one, two = mr[:i + 1] + [sea], [mr[0], sea] + mr[i + 1:]
north, south = (one, two) if sum(p[1] for p in one) / len(one) > sum(p[1] for p in two) / len(two) else (two, one); assert max(p[1] for p in south) <= corner[1] + 0.05 * Q
polys[mi[0]] = (ID['MAR'], [north]); polys.append((ID['SAH'], [south]))

class Topo: pass
def topology(polys):
  """polygons → shared arcs: every border once, whoever stands on its sides"""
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
  t = Topo(); t.polys, t.arcs, t.arc_ids, t.ring_arcs = polys, arcs, arc_ids, ring_arcs; return t
WORLD = topology(polys); arcs, arc_ids, ring_arcs = WORLD.arcs, WORLD.arc_ids, WORLD.ring_arcs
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

def ints(v):
    """whole numbers → bytes: the small ones (a step along a coast) take one each"""
    out = bytearray()
    for x in v:
        x = int(x); x = x * 2 if x >= 0 else -x * 2 - 1
        while x > 127: out.append(x & 127 | 128); x >>= 7
        out.append(x)
    return bytes(out)
def flat_ints(P, E, N, q):
    """points of the unit sphere → steps of `q` on the plane that touches it at the stop's middle, each from the one before (the page puts the height back: they are all on this side)"""
    X = np.round(np.stack([P @ E, P @ N], -1) / q).astype(int); return np.diff(X, axis=0, prepend=[[0, 0]]).ravel()
def pack_flat(L, c, E, N, q):
    """→ the points of all lines one after another · one row a line: how many, side a, side b"""
    P = np.concatenate([p for p, *_ in L]); assert (P @ c).min() > 0.1, (P @ c).min()
    return ints(flat_ints(P, E, N, q)), ints([v for p, a, b in L for v in (len(p), a, b)]), len(P)

def binfile(head, parts):
    """a file = its header (JSON, padded) + the parts one after another, each on a 4-byte line; the header says where"""
    body, at = b'', {}
    for k, b in parts: at[k] = [len(body), len(b)]; body += b + b'\0' * (-len(b) % 4)
    h = json.dumps({**head, 'at': at}, separators=(',', ':'), ensure_ascii=False).encode(); h += b' ' * (-len(h) % 4)
    return struct.pack('<4sI', b'BL01', len(h)) + h + body

# ================================================================== the whole globe
if PART in ('', 'world'):
    W = lines(0.011, 0.07, 2.5)
    b, t, n = pack_lines(W, np.zeros(3), 1.0)
    put('world.bin', binfile({'points': n, 'arcs': len(W)}, [('p', b), ('a', t)]))
    print(f'the globe: {n} points, {len(W)} lines')
BY_POLY = {}
for (cid, pi, hole, row), a in zip(ring_arcs, RING_AREA): BY_POLY.setdefault((pi, cid), []).append((hole, row, a))

w, h = 2048, 1024
order = sorted(BY_POLY.items(), key=lambda kv: -max(r[2] for r in kv[1]))      # (the big ones first: an enclave lands on top of its hole)
class Pen:
    """PIL's polygon, a ring thinned to less than a triangle left out"""
    def __init__(self, im): self.d = ImageDraw.Draw(im)
    def polygon(self, xy, fill):
        if len(xy) >= 3: self.d.polygon(xy, fill=fill)
if PART in ('', 'world'):
    im = Image.new('L', (w, h), 0)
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

def crossed(xy):
    """does a ring cross itself? (a narrow neck of land or water, thinned too much: the Suez Canal)"""
    A = np.asarray(xy); B = np.roll(A, -1, 0); n = len(A); side = lambda p, q, r: (q[:, None, 0] - p[:, None, 0]) * (r[None, :, 1] - p[:, None, 1]) - (q[:, None, 1] - p[:, None, 1]) * (r[None, :, 0] - p[:, None, 0])
    s = side(A, B, A); hit = (s * np.roll(s, -1, 1) < 0); return bool((hit & hit.T).any())
def calm(r, xy, d):
    """a ring without its narrow inlets (a fjord whose mouth is under `d` wide is cut across): from each point to the farthest one near by, when what lies between is a bite OUT of the land"""
    n = len(r); A = np.asarray(xy); ccw = (A[:, 0] * np.roll(A[:, 1], -1) - np.roll(A[:, 0], -1) * A[:, 1]).sum() > 0
    s0 = int(np.argmax(np.linalg.norm(A - A.mean(0), axis=1))); idx = [(s0 + i) % n for i in range(n)]; A = A[idx]; keep = [0]; i = 0; most = max(8, n // 5)
    while i < n - 1:
        js = np.arange(i + 2, min(n, i + most)); go = i + 1
        if len(js):
            near = js[np.linalg.norm(A[js] - A[i], axis=1) < d]
            for j in near[::-1]:
                q = A[i:j + 1]; bite = (q[:-1, 0] * q[1:, 1] - q[1:, 0] * q[:-1, 1]).sum() + q[-1, 0] * q[0, 1] - q[0, 0] * q[-1, 1]
                if (bite < 0) == ccw and np.linalg.norm(np.diff(q, axis=0), axis=1).sum() > 1.6 * np.linalg.norm(A[j] - A[i]): go = int(j); break
        keep.append(go); i = go
    return [r[idx[k]] for k in keep if k < n]
CALM = {'chile': 1.3, 'norway': 1.4, 'japan': 1.0, 'denmark': 1.3, 'greece': 1.3, 'guineabissau': 1.5, 'bangladesh': 1.4, 'iceland': 1.1, 'ireland': 1.3, 'philippines': 1.2, 'southkorea': 1.3, 'canada': 1.1, 'unitedkingdom': 1.1, 'netherlands': 1.2, 'croatia': 1.0, 'kuwait': 1.0, 'finland': 1.0, 'sweden': 1.0, 'estonia': 1.1}      # (pt of the close-up: the mouths that are cut across)

def whole(cid):
    """a country's own outlines, with no line inside it: where two of its pieces meet (Somaliland, Baikonur, Crimea) the line between them goes and what is left is joined up"""
    rows, loose = [], {}
    for c, pi, hole, row in ring_arcs:
        if c != cid: continue
        left = [t for t in row if SIDES[t if t >= 0 else ~t] is not None]
        if len(left) == len(row):
            if not hole: rows.append(row)
        else:
            for t in left: loose.setdefault(arcs[t][0] if t >= 0 else arcs[~t][-1], []).append(t)
    while loose:
        start = at = next(iter(loose)); row = []
        while True:
            q = loose[at]; t = q.pop()
            if not q: del loose[at]
            row.append(t); at = arcs[t][-1] if t >= 0 else arcs[~t][0]
            if at == start: break
        rows.append(row)
    return rows

def stop(key, code, box):
    cid = ID[code]
    inbox = lambda r: box is None or (box[0] <= sum(p[0] for p in r) / len(r) / Q <= box[2] and box[1] <= sum(p[1] for p in r) / len(r) / Q <= box[3])
    own = [(r, area_deg(r), row) for row in whole(cid) for r in [ring_of(row, 0)]]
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
    wreach = min(max(R * 4.6, 17 * D2R), 62 * D2R); wppd = min(ppd, 420 / max(2 * R / D2R, 5.5)); wtol = (2.4 / wppd) ** 2      # (THE COUNTRY QUESTION stands farther out: its neighbours need their own sharp map)
    # -- the sharp borders
    Ls = lines(tol, (4 / ppd) ** 2, 1.6, keep=(c, math.cos(reach))); fine = D2R / ppd / 8; S = max(float(np.abs(p - c).max()) for p, *_ in Ls) + fine * 2; lp, la, n = pack_flat(Ls, c, E, N, fine)      # (an eighth of a pixel)
    Lw = lines(wtol, (9 / wppd) ** 2, 2.5, keep=(c, math.cos(wreach))); wq = D2R / wppd / 8; Sw = max(float(np.abs(p - c).max()) for p, *_ in Lw) + wq * 2; wp, wa, wn = pack_flat(Lw, c, E, N, wq)
    # -- which country, looking straight down (orthographic: two dot products in the shader): close up, and as far as the country question sees
    side = 1024; ext, wext = math.sin(reach), math.sin(wreach)
    def flat(r):
        q = xyz([p[0] / Q for p in r], [p[1] / Q for p in r]); z = q @ c; xy = np.stack([q @ E, q @ N], -1)
        far = z < 0.05; k = np.linalg.norm(xy, axis=1); xy[far] = xy[far] / np.maximum(k[far], 1e-9)[:, None] * 1.4      # (what is round the back is pushed out past the rim)
        return z, xy
    def whose(ext, tol, ppd):
        im = Image.new('L', (side, side), 0); dr = Pen(im); wat = Image.new('L', (side, side), 0); dw = Pen(wat)
        pix = lambda xy: [((x / ext + 1) / 2 * side - 0.5, (1 - y / ext) / 2 * side - 0.5) for x, y in xy]
        for (pi, cc), rings in order:
            if max(r[2] for r in rings) < (2 / ppd) ** 2: continue
            for hole, row, a in rings:
                rp = ring_of(row, tol / 4)
                if len(rp) < 3: continue
                z, xy = flat(rp)
                if z.max() < 0.05: continue
                if not hole: dr.polygon(pix(xy), fill=cc)
                elif all(SIDES[t if t >= 0 else ~t] is not None and SIDES[t if t >= 0 else ~t][1] == 0 for t in row): dw.polygon(pix(xy), fill=1)
        ids = np.array(im); ids[np.array(wat) > 0] = 0; return ids
    ids = whose(ext, tol, ppd); wide = whose(wext, wtol, wppd)
    # -- the block: every part of it that can be seen
    def part(row):      # (a calm outline: the block is a sign, the ground under it keeps the coast; one that crosses itself is thinned less)
        for k in (4 if key in CALM else 3, 2, 1, 0.4, 0.1):
            r = ring_of(row, tol * k)
            if key in CALM and len(r) >= 3: r = calm(r, flat(r)[1], CALM[key] * 3 * D2R / (ppd / 3))
            if len(r) < 3 or not crossed(flat(r)[1]): return r
        raise SystemExit(f'{key}: a part of its outline crosses itself')
    parts = [(part(row), a) for r, a, row in own if a >= ((19 if key in CALM else 15) / ppd) ** 2]
    parts = [p for p in parts if len(p[0]) >= 3]
    bs = math.sin(min(R * 1.75, 1.2))                                  # (the distance picture reaches past the shape: the glow on the ground)
    cap_v, cap_f, pv, rim, sd = [], [], [], [], 384
    im = Image.new('L', (sd, sd), 0); dr = ImageDraw.Draw(im); bend = min(4, 1.6 * max(1, R / D2R / 10)); step = bend * D2R      # (a huge country is seen from far away: longer triangles, still under a third of a pixel off the ball)
    for r, a in parts:
        z, xy = flat(r)
        if (np.roll(xy[:, 0], -1) * xy[:, 1] - xy[:, 0] * np.roll(xy[:, 1], -1)).sum() > 0: r = r[::-1]
        # (long straight borders bend with the globe too)
        d = []
        for i, p in enumerate(r):
            q = r[(i + 1) % len(r)]; m = max(1, math.ceil(max(abs(q[0] - p[0]) * math.cos(p[1] / Q * D2R), abs(q[1] - p[1])) / Q / bend))
            d += [(p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m) for j in range(m)]
        V3 = xyz([p[0] / Q for p in d], [p[1] / Q for p in d]); xy = np.stack([V3 @ E, V3 @ N], -1)
        dr.polygon([((x / bs + 1) / 2 * sd - 0.5, (1 - y / bs) / 2 * sd - 0.5) for x, y in xy], fill=1)
        V, F = split(list(V3), ears(xy), step * 1.05)
        o = len(cap_v); cap_v += V; cap_f += [(x + o, y + o, z_ + o) for x, y, z_ in F]; rim.append(V3); pv.append(len(V))
    v = np.array(cap_v); bS = float(np.abs(v - c).max()) + fine * 2      # (the rounding to an eighth of a pixel may push a point past the farthest one)
    assert len(v) < 65536 and (v @ c).min() > 0.05 and all(np.abs(np.array(cap_v[o_:o_ + len(m_)]) - m_).max() < 1e-12 for o_, m_ in zip(np.cumsum([0, *pv]), rim))      # (a part's rim = its first points: written once)
    sdf = edt(np.array(im) > 0); k = sd / 2 / bs                        # texels a unit
    small = np.asarray(Image.fromarray(sdf.astype(np.float32)).resize((192, 192), Image.BOX)); big_d = float(sdf.max())
    sdf8 = (128 + np.clip(small / big_d, -1, 1) * 127).round().astype(np.uint8)
    # -- where its name stands: the roomiest place · what the camera frames: the outline's own far points, all round
    P = np.concatenate(rim)      # (every piece that stands up: an island left out here would hang over the edge of the page)
    j = np.unravel_index(np.argmax(sdf), sdf.shape); lx, ly = ((j[1] + 0.5) / sd * 2 - 1) * bs, (1 - (j[0] + 0.5) / sd * 2) * bs
    lab = c * math.sqrt(1 - lx * lx - ly * ly) + E * lx + N * ly
    xy = np.stack([P @ E, P @ N], -1); fr = sorted({int(np.argmax(xy @ np.array([math.cos(t), math.sin(t)]))) for t in np.arange(0, 2 * math.pi, math.pi / 12)})
    r5 = lambda a: [round(float(x), 10) for x in a]; i3 = lambda a: [int(round(float(x) * 32767)) for x in a]
    touch = {}      # (each neighbour's own piece of land that touches this country: eight far points of it, as seen from here)
    for (cc, pi, hole, row) in ring_arcs:
        if cc != cid and not hole and any(SIDES[t if t >= 0 else ~t] and cid in SIDES[t if t >= 0 else ~t] for t in row): touch.setdefault(cc, []).append(row)
    hood = []
    for cc, rs in sorted(touch.items()):
        H = [xyz([p[0] / Q for p in r], [p[1] / Q for p in r]) for r in (ring_of(row, tol) for row in rs) if len(r) >= 3]
        if not H: continue      # (a scrap of land too small to see from here)
        H = np.concatenate(H); hx = np.stack([H @ E, H @ N], -1)
        if (H @ c).min() < 0.2: hood.append([cc, []]); continue
        hood.append([cc, [v_ for t in np.arange(0, 2 * math.pi, math.pi / 4) for v_ in i3(H[int(np.argmax(hx @ np.array([math.cos(t), math.sin(t)])))])]])
    head = {'key': key, 'id': cid, 'c': r5(c), 'e': r5(E), 'n': r5(N), 'r': round(R, 6), 'reach': round(reach, 6), 'ext': round(ext, 6), 'q': fine, 'wq': wq, 'ls': S, 'bs': bS, 'sdf': round(bs, 6), 'deep': round(big_d / k, 7),
            'label': r5(lab), 'frame': [x for i in fr for x in i3(P[i])], 'hood': hood, 'wreach': round(wreach, 6), 'wext': round(wext, 6), 'ws': Sw, 'points': n, 'wpoints': wn, 'rings': [len(r) for r in rim], 'pv': pv, 'tris': len(cap_f)}
    pics = [('id', webp(ids)), ('wide', webp(wide)), ('sdf', webp(sdf8))]
    put(f'c/{key}.bin', binfile(head, [('p', lp), ('a', la), ('wp', wp), ('wa', wa), ('v', ints(flat_ints(v, E, N, fine))), ('f', ints(np.diff(np.array(cap_f).ravel(), prepend=0))), *pics]))
    print(f'{key:22} radius {R / D2R:5.1f}°  borders {n:5} + {wn:5} points {(len(lp) + len(wp)) / 1024:5.1f} KB  block {len(v):5} vertices {len(cap_f):5} triangles, {len(rim):2} parts  pictures {len(pics[0][1]) / 1024:4.1f} + {len(pics[1][1]) / 1024:4.1f} + {len(pics[2][1]) / 1024:4.1f}  → {len(files[f"c/{key}.bin"]) / 1024:.0f} KB', flush=True)
if PART in ('', 'stops'):
    for key, (code, box) in STOPS.items():
        if key in OPT.get('stops', key).split(','): stop(key, code, box)

# ================================================================== the names + the cities, each city's place checked against a second source
if PART in ('', 'world'):
    P = json.load(open(raw('ne_10m_populated_places.geojson'), encoding='utf8'))['features']
    gn = {}
    for line in open(raw(os.path.join('gn', 'cities15000.txt')), encoding='utf8'):
        f = line.split('\t')
        for k in {fold(x) for x in (f[1], f[2], *f[3].split(',')) if x}: gn.setdefault((k, f[8]), []).append((float(f[4]), float(f[5]), int(f[14] or 0), f[7]))
    cities, worst, bad = {}, (0, ''), []
    for name, code in CITIES.items():
        want = fold(NE_NAME.get(name, name)); hit = [f['properties'] for f in P if want in {fold(x) for k in ('NAME', 'NAMEALT', 'NAMEASCII', 'NAME_EN') for x in (f['properties'].get(k) or '').split('|') if x} and f['properties']['ADM0_A3'] in {NE_CODE.get(name, code), *[a for a, b in MERGE.items() if b == code]}]
        if not hit: bad.append(f'{name} ({code}): not in Natural Earth'); continue
        q = max(hit, key=lambda q: q['POP_MAX']); lat, lon = q['LATITUDE'], q['LONGITUDE']
        g = gn.get((fold(GN_NAME.get(name, name)), ISO2[code]))
        if not g:      # (a small town: the longer list)
            g = [(float(f[4]), float(f[5]), int(f[14] or 0), f[7]) for f in (l.split('\t') for l in open(raw(os.path.join('gn', 'cities1000.txt')), encoding='utf8')) if f[8] == ISO2[code] and fold(name) in {fold(x) for x in (f[1], f[2], *f[3].split(','))}]
        if not g: bad.append(f'{name} ({code}): not in GeoNames'); continue
        g = max(g, key=lambda t: (CAPITAL.get(name) == code and t[3] == 'PPLC', t[2])); km = 6371 * math.acos(min(1, float(xyz(lon, lat) @ xyz(g[1], g[0]))))
        if km > 25: bad.append(f'{name} ({code}): the two sources are {km:.0f} km apart'); continue
        if CAPITAL.get(name) == code and g[3] != 'PPLC': bad.append(f'{name} ({code}): no capital in GeoNames ({g[3]})')
        if CAPITAL.get(name) != code and g[3] == 'PPLC': bad.append(f'{name} ({code}): a capital in GeoNames, a wrong answer here')
        worst = max(worst, (km, name)); cities[name] = [code, round(lat, 4), round(lon, 4)]
    for name, (lat, lon) in PIN.items(): cities[name][1:] = [lat, lon]
    if bad: print('\n'.join(bad)); 'loose' in OPT or sys.exit(1)
    print(f'{len(cities)} cities: the two sources agree, at most {worst[0]:.1f} km apart ({worst[1]}); every capital is one in GeoNames too')
    un = {c for c in codes if (prop[c]['TYPE'] == 'Sovereign country' and c not in NOT_UN) or c in UN_TOO}; assert len(un) == 193, len(un)
    label = {c: [ID[c], NAMES.get(c, prop[c]['NAME_LONG']), round(prop[c]['LABEL_Y'], 3), round(prop[c]['LABEL_X'], 3), int(c in un)] for c in codes}
    nm = {v[1] for v in label.values()}; miss = sorted({n for q in ROWS for n in q[4]} - nm); assert not miss, miss
    # ---- who touches whom (among the countries that are asked)
    by = {ID[q[1]]: q[0] for q in ROWS}; touch = {q[0]: set() for q in ROWS}
    for s_ in SIDES:
        if s_ and s_[0] in by and s_[1] in by: touch[by[s_[0]]].add(by[s_[1]]); touch[by[s_[1]]].add(by[s_[0]])
    touch['zambia'].add('botswana'); touch['botswana'].add('zambia')      # (150 m of river at Kazungula: too short for the map's data)
    rows = ',\n'.join(f"  {k}: '{' '.join(sorted(v))}'" for k, v in sorted(touch.items()))
    with open(os.path.join(ROOT, 'js', 'games', 'borderline', 'touch.js'), 'wb') as f: f.write(f"// BORDERLINE — WHO SHARES A BORDER (GENERATED by scripts/build-borderline-maps.py from the map itself): two countries of one run never touch.\nexport const TOUCH = Object.freeze({{\n{rows},\n}});\n".encode())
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
    put('maps.json', json.dumps({'countries': label, 'cities': cities, 'grid': rows}, separators=(',', ':'), ensure_ascii=False).encode())

# ================================================================== AMERICA (docs/borderline.md "THE AMERICA MAP"): the fifty states laid flat
#   usa.bin       four sheets — main (the lower 48), ak, hi, ne (the Northeast again, finer: it is shown blown up) — each: every state's rings (flat x y + the same points on the
#                 globe: the map unrolls off it), its top's triangles, the borders (each once, with its two states)
#   usa-sdf.webp  one square a state: the distance from its border (128 = the border), for its light, its shade, its draining + filling
#   usa-lights.webp  the city lights over North America, finer than the globe's · usa.json  names' places, cities, frames
# FLAT = Albers' equal-area projection, in radii of the Earth: the lower 48 lie on the globe where they are (the table touches it at 96° W, 38° N). Lakes are cut out (Michigan looks like
# Michigan); Washington, D.C. is drawn as part of Maryland; Hawaii without the reefs north-west of Kauai.
if PART in ('', 'america'):
    ST = [json.loads(m) for m in __import__('re').findall(r'^  (\[".*\]),$', open(os.path.join(ROOT, 'js', 'games', 'borderline', 'states.js'), encoding='utf8').read(), 8)]; assert len(ST) == 50
    SID = {r[0]: i + 1 for i, r in enumerate(ST)}
    def albers(p1, p2, lat0, lon0):
        p1, p2, lat0 = p1 * D2R, p2 * D2R, lat0 * D2R; n = (math.sin(p1) + math.sin(p2)) / 2; C = math.cos(p1) ** 2 + 2 * n * math.sin(p1); r0 = math.sqrt(C - 2 * n * math.sin(lat0)) / n
        def f(lon, lat):
            lon, lat = np.asarray(lon, float), np.asarray(lat, float); lon = np.where(lon - lon0 > 180, lon - 360, lon); r = np.sqrt(C - 2 * n * np.sin(lat * D2R)) / n; t = n * (lon - lon0) * D2R
            return np.stack([r * np.sin(t), r0 - r * np.cos(t)], -1)
        return f
    PROJ = {'main': albers(29.5, 45.5, 38, -96), 'ak': albers(55, 65, 62, -154), 'hi': albers(18.5, 21.5, 20.5, -157.4)}; PROJ['ne'] = PROJ['main']
    NE8 = ['CT', 'DE', 'MA', 'MD', 'NH', 'NJ', 'RI', 'VT']; NE_ALL = NE8 + ['NY', 'PA', 'ME', 'VA', 'WV']
    sheet_of = lambda k: 'ak' if k == 'AK' else 'hi' if k == 'HI' else 'main'
    U = []
    for f in json.load(open(raw('ne_10m_admin_1_states_provinces_lakes.geojson'), encoding='utf8'))['features']:
        q = f['properties']
        if q['adm0_a3'] != 'USA': continue
        k = 'MD' if q['postal'] == 'DC' else q['postal']; g = f['geometry']
        for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
            rings = []
            for r in p:
                pts = []
                for x, y in r:
                    v = (int(round(x * Q)), int(round(y * Q)))
                    if not pts or pts[-1] != v: pts.append(v)
                if len(pts) > 1 and pts[0] == pts[-1]: pts.pop()
                if len(pts) >= 3: rings.append(pts)
            if rings and not (k == 'HI' and np.mean([v[0] for v in rings[0]]) < -160.6 * Q): U.append((SID[k], rings))
    T = topology(U); TW = [weigh(a) for a in T.arcs]; TS = [sorted({c for c, _ in s}) for s in T.arc_ids]
    inner = [len(s) == 1 and len(q) > 1 for s, q in zip(TS, T.arc_ids)]      # (D.C.'s border with Maryland)
    INLET = {'main': 0.0032, 'ne': 0.0026, 'ak': 0.012, 'hi': 0.0012}; LEAST = {'main': 0.03, 'ne': 0.005, 'ak': 0.30, 'hi': 0.004}      # (the mouths that are cut across, radii of the Earth · the smallest island drawn, square degrees)
    # THE CALM COAST: a stretch of coast (a border with one state only) loses its narrow inlets, as calm() does it for a country's block; the borders between two states stay as they are
    left = {}      # (which side of a stretch the land is on: a ring that runs against the clock has it on its left)
    for cid, pi, hole, row in T.ring_arcs:
        r = [p for t in row for p in (T.arcs[t] if t >= 0 else T.arcs[~t][::-1])[:-1]]; A = np.array(r, float); ccw = (A[:, 0] * np.roll(A[:, 1], -1) - np.roll(A[:, 0], -1) * A[:, 1]).sum() > 0
        for t in row: left.setdefault(t if t >= 0 else ~t, ccw == (t >= 0))
    arc_memo = {}
    def u_arc(i, tol, name=None):
        if (i, tol, name) in arc_memo: return arc_memo[i, tol, name]
        a = [p for p, w in zip(T.arcs[i], TW[i]) if w >= tol]; d = INLET.get(name, 0); n = len(a)
        if d and len(TS[i]) == 1 and not inner[i] and n > 4:
            A = PROJ[name]([p[0] / Q for p in a], [p[1] / Q for p in a]); keep, k = [0], 0; most = n // 2 if a[0] != a[-1] else n // 4
            while k < n - 1:
                js = np.arange(k + 2, min(n, k + max(8, most))); go = k + 1
                for j in (js[np.linalg.norm(A[js] - A[k], axis=1) < d][::-1] if len(js) else ()):
                    q = A[k:j + 1]; bite = (q[:-1, 0] * q[1:, 1] - q[1:, 0] * q[:-1, 1]).sum() + q[-1, 0] * q[0, 1] - q[0, 0] * q[-1, 1]
                    if (bite < 0) == left[i] and np.linalg.norm(np.diff(q, axis=0), axis=1).sum() > 1.6 * np.linalg.norm(A[j] - A[k]): go = int(j); break
                keep.append(go); k = go
            a = [a[k] for k in keep]
        arc_memo[i, tol, name] = a; return a
    def u_ring(row, tol, name=None):
        out = []
        for t in row: a = u_arc(t if t >= 0 else ~t, tol, name); out += (a if t >= 0 else a[::-1])[:-1]
        return out
    def bend(a, close):      # (long straight borders — the 49th parallel — are arcs on the flat map)
        out = []
        for p, q in zip(a, a[1:] + ([a[0]] if close else [])):
            p_, q_ = min(p, q), max(p, q); m = max(1, math.ceil(max(abs(q[0] - p[0]) * math.cos(p[1] / Q * D2R), abs(q[1] - p[1])) / Q / 1.5)); st = [(p_[0] + (q_[0] - p_[0]) * j / m, p_[1] + (q_[1] - p_[1]) * j / m) for j in range(m + 1)]; out += (st if p == p_ else st[::-1])[:-1]
        return out if close else out + [a[-1]]
    ll = lambda a: ([p[0] / Q for p in a], [p[1] / Q for p in a])
    u_area = lambda r: area_deg(r)
    big = {}
    for cid, pi, hole, row in T.ring_arcs:
        if not hole: big[cid] = max(big.get(cid, 0), u_area(u_ring(row, 0)))
    # D.C. inside Maryland: its ring is dropped, Maryland's own outline runs round it — so both are drawn as tops, no line between them
    SHEETS = {'main': (0.045, [r[0] for r in ST if r[0] not in ('AK', 'HI')]), 'ak': (0.09, ['AK']), 'hi': (0.022, ['HI']), 'ne': (0.016, NE_ALL)}      # (the thinning: degrees a point may move)
    parts, uj, fine = [], {'sheets': {}, 'states': {}}, {}
    for name, (deg, keys) in SHEETS.items():
        ids = {SID[k] for k in keys}; proj = PROJ[name]; tol = deg ** 2 * 0.5; least = LEAST[name]; V, X, I, F, R, L, LX, A = [], [], [], [], [], [], [], []; used = set(); n = 0
        for cid, pi, hole, row in T.ring_arcs:
            if cid not in ids or hole: continue
            r = u_ring(row, tol, name); full = u_area(u_ring(row, 0))
            if len(r) < 3 or (full < least and full < big[cid]): continue
            r = bend(r, True); xy = proj(*ll(r))
            if (xy[:, 0] * np.roll(xy[:, 1], -1) - np.roll(xy[:, 0], -1) * xy[:, 1]).sum() < 0: r = r[::-1]; xy = xy[::-1]
            tri = ears(xy); F += [(a + n, b_ + n, c_ + n) for a, b_, c_ in tri]; V.append(xy); X.append(xyz(*ll(r))); I += [cid] * len(r); R.append((len(r), cid)); n += len(r)
            fine.setdefault(cid, {}).setdefault(name, []).append(xy)
            for t in row: used.add(t if t >= 0 else ~t)
        for i in sorted(used):
            if inner[i]: continue
            a = bend(u_arc(i, tol, name), False)
            if len(a) < 2: continue
            L.append(proj(*ll(a))); LX.append(xyz(*ll(a))); s2 = [c for c in TS[i]] + [0]; A += [len(a), s2[0] | s2[1] << 8]
        V, X, L, LX = map(np.concatenate, (V, X, L, LX)); assert n < 65536
        lo, hi = V.min(0), V.max(0); mid, half = (lo + hi) / 2, float((hi - lo).max() / 2) * 1.0001; e2 = lambda a: np.clip(np.round((a - mid) / half * 32767), -32767, 32767).astype('<i2').tobytes(); e3 = lambda a: np.round(a * 32767).astype('<i2').tobytes()
        parts += [(f'{name}.v', e2(V)), (f'{name}.x', e3(X)), (f'{name}.i', bytes(I)), (f'{name}.f', np.array(F, '<u2').tobytes()), (f'{name}.l', e2(L)), (f'{name}.y', e3(LX)), (f'{name}.a', np.array(A, '<u2').tobytes())]
        sel = V if name != 'ne' else V[np.isin(np.array(I), [SID[k] for k in NE8])]
        ang = np.arange(0, 2 * math.pi, math.pi / 24); uj['sheets'][name] = {'mid': [round(float(v), 7) for v in mid], 'half': round(half, 8), 'rings': [v for r in R for v in r], 'frame': [[round(float(x), 5) for x in sel[int(np.argmax(sel @ np.array([math.cos(t), math.sin(t)])))]] for t in ang]}
        print(f'{name:5} {n:6} points, {len(F):6} triangles, {len(L):6} border points, {len(R)} parts')
    # ---- one square a state
    CELL, COLS = 96, 10; atlas = np.zeros((5 * CELL, COLS * CELL), np.uint8)
    for r in ST:
        k, cid = r[0], SID[r[0]]; sh = 'ne' if k in NE_ALL and k != 'NY' else sheet_of(k); rs = fine[cid][sh]; P2 = np.concatenate(rs); lo, hi = P2.min(0), P2.max(0); m, e = (lo + hi) / 2, float((hi - lo).max() / 2) * 1.36; sd = 192
        im = Image.new('L', (sd, sd), 0); dr = ImageDraw.Draw(im)
        for q in rs: dr.polygon([((x - m[0]) / e * sd / 2 + sd / 2 - 0.5, sd / 2 - (y - m[1]) / e * sd / 2 - 0.5) for x, y in q], fill=1)
        d = edt(np.array(im) > 0); deep = float(d.max()); c8 = np.asarray(Image.fromarray(d.astype(np.float32)).resize((CELL, CELL), Image.BOX)); y0, x0 = (cid - 1) // COLS * CELL, (cid - 1) % COLS * CELL
        atlas[y0:y0 + CELL, x0:x0 + CELL] = (128 + np.clip(c8 / deep, -1, 1) * 127).round().astype(np.uint8); j = np.unravel_index(np.argmax(d), d.shape); lab = m + np.array([(j[1] + 0.5) / sd * 2 - 1, 1 - (j[0] + 0.5) / sd * 2]) * e
        area = sum(abs((q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]).sum()) / 2 for q in fine[cid][sheet_of(k)]); g5 = lambda a: [round(float(v), 6) for v in a]
        uj['states'][k] = {'id': cid, 'sheet': sheet_of(k), 'c': g5(m), 'e': round(e, 6), 'deep': round(deep / sd * 2 * e, 7), 'label': g5(lab), 'area': round(area, 8), 'box': g5([*lo, *hi]), 'ne': k in NE8}
    b = io.BytesIO(); Image.fromarray(atlas).convert('RGB').save(b, 'WEBP', quality=88, method=6); put('usa-sdf.webp', b.getvalue())
    LI = Image.open(raw('lights.jpg')).convert('L'); W0, H0 = LI.size; box = (0, round(H0 * 15 / 180), round(W0 * 120 / 360), round(H0 * 75 / 180)); LL = np.asarray(LI.crop(box), float) / 255; LL = np.clip((LL - 0.1) / 0.8, 0, 1) ** 0.75
    b = io.BytesIO(); Image.fromarray((LL * 255).round().astype(np.uint8)).convert('RGB').save(b, 'WEBP', quality=78, method=6); put('usa-lights.webp', b.getvalue())
    uj['lights'] = [round(box[0] / W0, 6), round(1 - box[3] / H0, 6), round(box[2] / W0, 6), round(1 - box[1] / H0, 6)]      # (u0, v0, u1, v1 on the whole world's picture, v from the south)
    # ---- the 200 cities: Natural Earth's place, else the Census Bureau's (both public domain) — each checked against GeoNames (nothing of it ships): the right state, not far apart
    CEN = {'Boise': 'Boise City', 'Indianapolis': 'Indianapolis', 'Honolulu': 'Urban Honolulu', 'Coeur d’Alene': "Coeur d'Alene"}; census = {}
    for line in open(raw('gaz_place.txt'), encoding='utf8').read().split('\n')[1:]:
        q = [x.strip() for x in line.split('\t')]
        if len(q) > 10: census.setdefault((q[0], __import__('re').sub(r' (city and borough|city|town|CDP|borough|village|municipality)( \(balance\))?$', '', q[3])), (float(q[10]), float(q[11])))
    GN = {}
    for line in open(raw(os.path.join('gn', 'cities1000.txt')), encoding='utf8'):
        q = line.split('\t')
        if q[8] == 'US':
            for nm in {fold(x) for x in (q[1], q[2], *q[3].split(',')) if x}: GN.setdefault((q[10], nm), []).append((float(q[4]), float(q[5]), int(q[14] or 0), q[7]))
    NEP = {}
    for f in json.load(open(raw('ne_10m_populated_places.geojson'), encoding='utf8'))['features']:
        q = f['properties']
        if q['ADM0_A3'] == 'USA': NEP.setdefault((q['ADM1NAME'], fold(q['NAME'])), q)
    worst, src, uc = (0, ''), {'Natural Earth': 0, 'US Census Bureau': 0}, {}
    for key, state, cap, wrong, *_ in ST:
        rows = []
        for nm in [cap, *wrong]:
            alt = {'St. Paul': 'Saint Paul', 'New York City': 'New York', 'St. Louis': 'Saint Louis', 'St. George': 'Saint George'}.get(nm, nm); q = NEP.get((state, fold(nm))) or NEP.get((state, fold(alt)))
            if q: lat, lon = q['LATITUDE'], q['LONGITUDE']; src['Natural Earth'] += 1
            else:
                hit = census.get((key, CEN.get(nm, nm))) or census.get((key, alt))
                if not hit: sys.exit(f'{nm}, {state}: in neither source')
                lat, lon = hit; src['US Census Bureau'] += 1
            g = GN.get((key, fold(nm))) or GN.get((key, fold(alt)))
            if not g: sys.exit(f'{nm}, {state}: not in GeoNames')
            g = max(g, key=lambda t: t[2]); km = 6371 * math.acos(min(1, float(xyz(lon, lat) @ xyz(g[1], g[0]))))
            if km > 25: sys.exit(f'{nm}, {state}: the two sources are {km:.0f} km apart')
            if nm == cap and g[3] != 'PPLA' and g[3] != 'PPLA2': print('  not a seat of a state in GeoNames:', nm, state, g)
            worst = max(worst, (km, f'{nm}, {state}')); f2 = PROJ[sheet_of(key)](lon, lat); rows.append([nm, *[round(float(v), 6) for v in f2]])
        uc[key] = rows
    uj['cities'] = uc; print(f'{sum(map(len, uc.values()))} cities of 50 states ({src}): the second source agrees, at most {worst[0]:.1f} km apart ({worst[1]})')
    put('usa.bin', binfile({}, parts)); put('usa.json', json.dumps(uj, separators=(',', ':'), ensure_ascii=False).encode())
    for n in ('usa.bin', 'usa.json', 'usa-sdf.webp', 'usa-lights.webp'): print(f'{n}: {len(files[n]) / 1024:.0f} KB')
    if 'peek' in OPT: Image.fromarray(atlas).save(OPT['peek'])

for name, data in files.items():
    p = os.path.join(OUT, name); os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as f: f.write(data)
have = sorted(os.path.relpath(os.path.join(d, f), OUT).replace(os.sep, '/') for d, _, fs in os.walk(OUT) for f in fs if f != 'manifest.json')
read = lambda n: open(os.path.join(OUT, n), 'rb').read()
man = {n: {'bytes': len(d), 'sha256': hashlib.sha256(d).hexdigest()} for n in have for d in [read(n)]}
if PART not in ('stops', 'america') or 'out' in OPT:
  with open(os.path.join(OUT, 'manifest.json'), 'wb') as f: f.write((json.dumps(man, indent=1) + '\n').encode())
print(f'{len(files)} files written; ALL {sum(m["bytes"] for m in man.values()) / 1024:.0f} KB in {len(man)} files')
