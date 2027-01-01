#!/usr/bin/env python3
"""THE ALIEN RUNNER, R3 — THE PACKER (docs/alienrun.md "THE FILES"): the owner's models → two small files + the two Earth maps.

    python -P -E scripts/build-alienrun-assets.py [--only=alien,props,earth,moon] [--dest=<folder>]

  alien-animated-2.glb (Meshy, 20,000 triangles, 63 joints)  → models/alien.glb   ~6,000 triangles, 22 joints, five clips baked as poses (30 a second)
  ufo.glb (Meshy, 1.2 million triangles)                     → models/props.glb   the hull, its colours flat (the lights + the glass are made in code)
  astronaut.glb (Meshy, 19,000, no rig)                      →        "           a white suit with two flags + a shoulder mask a corner
  free/rover-quaternius-cc0.glb (Quaternius, CC0)            →        "           the moon buggy's body, drawn to its hit box; its wheels are made in code
  combine.glb (Meshy, 20,000)                                →        "           its red body; lamps, teeth, tires, exhaust, glass made new in their places
  meteor.glb (Meshy, 20,000)                                 →        "           the rock; its five main cracks as lines in the file's extras
  taxi.glb · bus.glb (Meshy, 20,000 each)                    →        "           their bodies; glass, lamps, grille, bumpers, wheels made new in their places (R8)
  earth-day-4096.jpg · earth-clouds-4096.jpg (NASA)          → earth/day.webp · earth/clouds.webp   2048 × 1024
  lroc_color_2k.jpg · ldem_4_uint.tif (NASA's CGI Moon Kit)  → moon.webp                           1280 × 640: its brightness | the light on its relief
Sources: Downloads/NEON/art-src/alienrun (never in git). DETERMINISTIC: the same sources = the same bytes. The UFO alone takes a few minutes + 3 GB (kept in a cache beside the sources).

The maths (reading, posing, the collapse under quadric error, quantizing) is LIGHTS OUT's packer's: imported, not copied.
A corner in props.glb: position int16 × 3 + a spare, normal int8 × 3 + a byte `part` (what the shader moves), colour u8 × 4 (sRGB).
"""
import sys, os, json, math, struct
import numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--')); sys.argv = sys.argv[:1]
import importlib.util as _ilu
def _module(name, file):
    s = _ilu.spec_from_file_location(name, os.path.join(HERE, file)); m = _ilu.module_from_spec(s); s.loader.exec_module(m); return m
art_src = _module('art_src', 'art_src.py'); LO = _module('lo_pack', 'build-lightsout-assets.py')
SRC = art_src.source_dir('alienrun', r'C:\Users\benja\Downloads\NEON\art-src\alienrun')
OUT = os.path.abspath(OPT.get('dest', os.path.join(ROOT, 'assets', 'alienrun'))); CACHE = os.path.join(SRC, 'cache')
ONLY = OPT['only'].split(',') if 'only' in OPT else None
for d in ('models', 'earth'): os.makedirs(os.path.join(OUT, d), exist_ok=True)
os.makedirs(CACHE, exist_ok=True)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
hexc = lambda h: np.array([h >> 16 & 255, h >> 8 & 255, h & 255], float) / 255


# ---------------------------------------------------------------- the mesh: normals by place, creases, the collapse
def by_place(P, q=5):
    _, inv = np.unique(np.round(P, q), axis=0, return_inverse=True); return inv.reshape(-1)


def smooth_normals(P, F):
    """a normal a PLACE: every face there, weighed by its area"""
    inv = by_place(P); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); A = np.zeros((inv.max() + 1, 3))
    for k in range(3): np.add.at(A, inv[F[:, k]], fn)
    return unit(A)[inv]


def creased(M, deg):
    """every face its own corners, a corner's normal = the faces round its place within `deg` of its own; then equal corners are one again"""
    P, F = M['P'], M['F']; inv = by_place(P); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); un = unit(fn); lim = math.cos(math.radians(deg)); at = [[] for _ in range(inv.max() + 1)]
    for f in range(len(F)):
        for k in range(3): at[inv[F[f, k]]].append(f)
    idx = F.reshape(-1); N = np.zeros((len(idx), 3))
    for c in range(len(idx)): f = c // 3; L = np.array(at[inv[idx[c]]]); N[c] = fn[L[(un[L] @ un[f]) > lim]].sum(0)
    out = {k: (v[idx] if isinstance(v, np.ndarray) and k != 'F' and len(v) == len(P) else v) for k, v in M.items()}; out['N'] = np.round(unit(N), 3); out['F'] = np.arange(len(idx)).reshape(-1, 3)
    return out


def plain(P, F, COL=None):
    n = len(P); return dict(P=P, N=np.zeros((n, 3)), UV=None, COL=COL, PAINT=np.zeros(n, np.int64), J=np.zeros((n, 4), np.int64), W=np.zeros((n, 4), np.int64), F=F, textured=False)


def solid(M, area=1e-12):
    """no face without an area, no corner without a face"""
    P, F = M['P'], M['F']; ok = np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1) > area; M = dict(M, F=F[ok]); return LO.order_mesh(M)


def pieces(P, F):
    """which connected piece a face belongs to"""
    inv = by_place(P); T = inv[F]; root = np.arange(inv.max() + 1)
    while True:
        r = root[T].min(1); new = root.copy()
        for k in range(3): np.minimum.at(new, T[:, k], r)
        new = new[new]
        if (new == root).all(): break
        root = new
    _, p = np.unique(root[T[:, 0]], return_inverse=True); return p.reshape(-1)


# ---------------------------------------------------------------- the file out
def add_mesh(g, name, M, part=None, skin=False):
    P = M['P']; n = len(P); s = float(np.abs(P).max()) / 32767; q = np.zeros((n, 4), np.int16); q[:, :3] = np.clip(np.round(P / s), -32767, 32767)
    A = {'POSITION': g.acc(g.view(q.tobytes(), 34962, 8), 5122, n, 'VEC3', mn=[int(x) for x in q[:, :3].min(0)], mx=[int(x) for x in q[:, :3].max(0)])}
    nq = np.zeros((n, 4), np.int8); nq[:, :3] = np.clip(np.round(unit(M['N']) * 127), -127, 127)
    if part is not None: nq.view(np.uint8)[:, 3] = part
    v = g.view(nq.tobytes(), 34962, 4); A['NORMAL'] = g.acc(v, 5120, n, 'VEC3', normalized=True)
    if part is not None: A['_PART'] = g.acc(v, 5121, n, 'SCALAR', off=3)
    if M['COL'] is not None: c = np.full((n, 4), 255, np.uint8); c[:, :3] = np.clip(np.round(M['COL'] * 255), 0, 255); A['COLOR_0'] = g.acc(g.view(c.tobytes(), 34962, 4), 5121, n, 'VEC4', normalized=True)
    if skin:
        A['JOINTS_0'] = g.acc(g.view(M['J'].astype(np.uint8).tobytes(), 34962, 4), 5121, n, 'VEC4'); A['WEIGHTS_0'] = g.acc(g.view(M['W'].astype(np.uint8).tobytes(), 34962, 4), 5121, n, 'VEC4', normalized=True)
    I = M['F'].astype(np.uint16).reshape(-1); assert n < 65536
    return {'name': name, 'attr': A, 'ind': g.acc(g.view(I.tobytes(), 34963), 5123, I.size, 'SCALAR'), 's': LO.f4(s)}


def write(path, g, meshes, extras, images=()):
    j = {'asset': {'version': '2.0', 'generator': 'NEON SPEAKEASY scripts/build-alienrun-assets.py'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': list(range(len(meshes)))}],
         'nodes': [{'name': m['name'], 'mesh': i, 'scale': [m['s']] * 3} for i, m in enumerate(meshes)], 'meshes': [{'name': m['name'], 'primitives': [{'attributes': m['attr'], 'indices': m['ind']}]} for m in meshes], 'extras': extras}
    if images: j['images'] = [{'bufferView': g.view(d), 'mimeType': 'image/webp'} for d in images]
    j.update(accessors=g.accs, bufferViews=g.views, buffers=[{'byteLength': len(g.bin)}]); js = json.dumps(j, separators=(',', ':'), sort_keys=True).encode(); js += b' ' * (-len(js) % 4); g.bin += b'\0' * (-len(g.bin) % 4)
    with open(path, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(g.bin)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(g.bin), b'BIN\0') + bytes(g.bin))
    print(f'{os.path.relpath(path, ROOT)}: {os.path.getsize(path) / 1024:.0f} KB · ' + ' · '.join(f"{m['name']} {g.accs[m['ind']]['count'] // 3} triangles, {g.accs[m['attr']['POSITION']]['count']} corners" for m in meshes))


# ---------------------------------------------------------------- THE ALIEN
FPS, TRIS = 30, 6000
# game name: (the file's clip, from, to (s), loop, is the hips' height pinned too?). The game moves him, never the clip: sideways + forward the hips are pinned in every one
CLIPS = {'run': ('Running', 0, None, True, False), 'leap': ('Run_and_Leap', 1.65, 2.20, False, True), 'slide': ('slide_light', 0.35, 0.70, False, False), 'hit': ('Hit_in_Back_While_Running', 0.0, 2.5, False, False), 'fall': ('dying_backwards', 0.35, 1.40, False, False)}
HIT = (0.10, 0.95)   # from the blow to his first firm step again
HAND, FOOT, LIMB = 1.35, 1.10, 1.12


def alien():
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'alien-animated-2.glb'))); M = LO.load_mesh(j, bn, {}); skin = j['skins'][0]; names = [j['nodes'][k].get('name', '').split(':')[-1] for k in skin['joints']]
    parent = {c: i for i, n in enumerate(j['nodes']) for c in n.get('children', [])}; jpos = {nd: k for k, nd in enumerate(skin['joints'])}
    # the joints he keeps: the fingers → the hand, the loose foot joints → the foot, the head's end → the head
    def home(k):
        nm = names[k]
        while nm.startswith('Bone_') or 'HandThumb' in nm or 'HandIndex' in nm or 'HandMiddle' in nm or 'HandRing' in nm or nm.endswith('_End'): k = jpos[parent[skin['joints'][k]]]; nm = names[k]
        return k
    to = np.array([home(k) for k in range(len(names))]); full = np.zeros((len(M['P']), len(names)))
    for c in range(4): np.add.at(full, (np.arange(len(M['P'])), to[M['J'][:, c]]), M['W'][:, c])
    full /= full.sum(1, keepdims=True); used = [k for k in range(len(names)) if full[:, k].max() > 0]; bones = [names[k] for k in used]; full = full[:, used]; B = {n: i for i, n in enumerate(bones)}
    # ---- the resting mesh, redrawn: bigger hands + feet, thicker arms + legs (never a scaled bone: a baked pose holds no size)
    IBM = LO.acc(j, bn, skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); at = {n: np.linalg.inv(IBM[k])[:3, 3] for k, n in enumerate(names)}
    P = M['P'].copy(); w = lambda *n: full[:, [B[x] for x in n]].sum(1)
    for s in ('Left', 'Right'):
        for a, b, wt in ((s + 'Arm', s + 'ForeArm', w(s + 'Arm')), (s + 'ForeArm', s + 'Hand', w(s + 'ForeArm')), (s + 'UpLeg', s + 'Leg', w(s + 'UpLeg')), (s + 'Leg', s + 'Foot', w(s + 'Leg'))):
            A, d = at[a], unit(at[b] - at[a]); r = P - A; r = r - (r @ d)[:, None] * d; P += r * ((LIMB - 1) * wt)[:, None]
        hand, el = at[s + 'Hand'], at[s + 'ForeArm']; hw = smooth(0.0, 0.85, w(s + 'Hand'))[:, None]; P += (P - hand) * (HAND - 1) * hw
        ft = np.array([at[s + 'Foot'][0], 0.0, at[s + 'Foot'][2]]); P += (P - ft) * (FOOT - 1) * smooth(0.1, 0.9, w(s + 'Foot', s + 'ToeBase'))[:, None]
    P[:, 1] -= P[:, 1].min(); F = M['F']
    # ---- his eyes, from the picture: a small mask seen from the front (the only thing the picture is used for)
    tex = np.asarray(LO.image_of(j, bn, 1), float) / 255; N0 = smooth_normals(P, F); H, W = tex.shape[:2]; head = w('Head') > 0.5; EYE = [-0.34, 1.30, 0.34, 1.64]; S = (192, 96); mask = np.zeros((S[1] * 2, S[0] * 2), np.float32); zb = np.full(mask.shape, -9.0); uv = M['UV']
    for f in F[(head[F].all(1)) & (N0[F][:, :, 2].mean(1) > 0.05)]:
        x = (P[f, 0] - EYE[0]) / (EYE[2] - EYE[0]) * mask.shape[1] - 0.5; y = (P[f, 1] - EYE[1]) / (EYE[3] - EYE[1]) * mask.shape[0] - 0.5; det = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
        if abs(det) < 1e-9: continue
        xa, xb, ya, yb = max(0, math.ceil(x.min())), min(mask.shape[1] - 1, math.floor(x.max())), max(0, math.ceil(y.min())), min(mask.shape[0] - 1, math.floor(y.max()))
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) - x[0], np.arange(ya, yb + 1) - y[0]); u = (X * (y[2] - y[0]) - (x[2] - x[0]) * Y) / det; v = ((x[1] - x[0]) * Y - X * (y[1] - y[0])) / det; ok = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6)
        z = P[f[0], 2] * (1 - u - v) + P[f[1], 2] * u + P[f[2], 2] * v; q = uv[f[0]][None, None] * (1 - u - v)[..., None] + uv[f[1]] * u[..., None] + uv[f[2]] * v[..., None]; c = tex[np.clip((q[..., 1] * H).astype(int), 0, H - 1), np.clip((q[..., 0] * W).astype(int), 0, W - 1)]
        sl = np.s_[ya:yb + 1, xa:xb + 1]; ok &= z > zb[sl]; zb[sl][ok] = z[ok]; mask[sl][ok] = (c[..., 1] < 0.36)[ok]
    pic = Image.fromarray((mask * 255).astype(np.uint8)); from_ = __import__('PIL.ImageFilter', fromlist=['x']); pic = pic.filter(from_.MedianFilter(9)).filter(from_.GaussianBlur(2.2)).resize(S, Image.LANCZOS); eyes = LO.webp(pic.convert('RGB'), 90)
    # ---- four joints a corner, bytes; one mesh without the picture's seams; the collapse
    J = np.argsort(-full, axis=1, kind='stable')[:, :4]; wt = np.take_along_axis(full, J, 1); wt /= wt.sum(1, keepdims=True); Wq = np.round(wt * 255).astype(np.int64); Wq[:, 0] += 255 - Wq.sum(1); J = np.where(Wq > 0, J, 0)
    inv = by_place(P); _, first = np.unique(inv, return_index=True); m = dict(P=P[first], N=np.zeros((len(first), 3)), UV=None, COL=None, PAINT=np.zeros(len(first), np.int64), J=J[first], W=Wq[first], F=inv[F], textured=False)
    m = LO.decimate(m, TRIS, (m['J'], m['W'])); m['N'] = smooth_normals(m['P'], m['F'])
    for _ in range(3):   # (a three-step light shows every dent of a small mesh: his normals are smoothed over their neighbours)
        S2 = m['N'] * 1.0
        for a, b in ((0, 1), (1, 2), (2, 0)): np.add.at(S2, m['F'][:, a], m['N'][m['F'][:, b]] * 0.5); np.add.at(S2, m['F'][:, b], m['N'][m['F'][:, a]] * 0.5)
        m['N'] = unit(S2)
    m = dict(m); m = LO.order_mesh(m)
    # ---- the poses
    rig = LO.Rig(j, bn); hips = names.index('Hips'); rows, table = [], {}
    for g, (clip, t0, t1, loop, flat) in CLIPS.items():
        a = rig.anim(clip); ch = rig.channels(a); L = rig.length(a); t0, t1 = (HIT if g == 'hit' else (t0, t1 or L)); n = max(2, round((t1 - t0) * FPS) + (0 if loop else 1)); start = len(rows); prev = None
        for f in range(n + 1):
            t = t0 + ((f % n) / n if loop else min(f, n - 1) / (n - 1)) * (t1 - t0); Wm = rig.world_at(ch, t); h = Wm[skin['joints'][hips]][:3, 3]; move = np.array([at['Hips'][0] - h[0], at['Hips'][1] - h[1] if flat else 0, at['Hips'][2] - h[2]]); row = []
            for i, k in enumerate(used):
                R = Wm[skin['joints'][k]] @ IBM[k]; dev = np.abs(R[:3, :3].T @ R[:3, :3] - np.eye(3)).max(); assert dev < 4e-3, f'{g}: the skin is not rigid ({dev:.4f})'
                q = LO.mat_quat(R[:3, :3]); q = -q if prev is not None and np.dot(q, prev[i][0]) < 0 else q; row.append((q, R[:3, 3] + move))
            rows.append(row); prev = row
        table[g] = dict(row=start, frames=n, len=round(t1 - t0, 4), loop=loop)
    D = np.zeros((len(rows), len(used), 8)); D[:, :, :4] = [[q for q, _ in r] for r in rows]; D[:, :, 4:7] = [[t for _, t in r] for r in rows]
    # (the lowest place of his skin in every row: the view stands him on the ground by it)
    def skinned(r):
        q, t = D[r, :, :4], D[r, :, 4:7]; o = np.zeros_like(m['P'])
        for c in range(4): Q = q[m['J'][:, c]]; v = m['P']; x = v + 2 * np.cross(Q[:, :3], np.cross(Q[:, :3], v) + Q[:, 3:4] * v); o += (x + t[m['J'][:, c]]) * (m['W'][:, c:c + 1] / 255)
        return o
    low = [round(float(skinned(r)[:, 1].min()), 4) for r in range(len(rows))]
    g = LO.GlbOut(); mesh = add_mesh(g, 'alien', m, skin=True); pose = g.view(D.astype(np.float16).tobytes())
    write(os.path.join(OUT, 'models', 'alien.glb'), g, [mesh], dict(bones=bones, clips=table, rows=len(rows), pose=pose, low=low, eye=EYE, fps=FPS, joints=[[round(float(x), 5) for x in at[n]] for n in bones], parents=[-1 if n == 'Hips' else B[names[jpos[parent[skin['joints'][names.index(n)]]]]] for n in bones]), [eyes])
    print('  ' + ' · '.join(f"{k} {v['frames']} frames, {v['len']} s" for k, v in table.items()), '· eyes', len(eyes), 'bytes')


# ---------------------------------------------------------------- THE UFO: a turned shape. Its 1.2 million triangles are cut by one half-plane between two of its lamps: that line IS the model's
# profile (every rim + groove of it, to 1.5 mm); it is spun again in 60 steps. A plain collapse stops at 9,500 triangles (doubled skins inside) and leaves facets a three-step light shows.
STEPS = 60
def section(P, F, ang):
    """the cut of the half-plane at `ang` → its longest line, (r, y) from one end to the other"""
    n = np.array([-math.sin(ang), 0, math.cos(ang)]); o = np.array([math.cos(ang), 0, math.sin(ang)]); d = P @ n; T = d[F]; hit = (T.min(1) < 0) & (T.max(1) >= 0) & ((P[F] @ o).min(1) > -0.01); seg = []
    for f in F[hit]:
        q = []
        for k in range(3):
            a, b = f[k], f[(k + 1) % 3]
            if (d[a] < 0) != (d[b] < 0): t = d[a] / (d[a] - d[b]); x = P[a] + (P[b] - P[a]) * t; q.append((min(a, b), max(a, b), float(x @ o), float(x[1])))
        if len(q) == 2: seg.append(q)
    at, pos = {}, {}
    for i, q in enumerate(seg):
        for a, b, r, y in q: at.setdefault((a, b), []).append(i); pos[(a, b)] = (r, y)
    left = set(range(len(seg))); lines = []
    while left:
        i = min(left); left.discard(i); L = [seg[i][0][:2], seg[i][1][:2]]
        for end in (0, 1):
            while True:
                k = L[-1] if end else L[0]; nx = [q for q in at[k] if q in left]
                if not nx: break
                left.discard(nx[0]); a, b = seg[nx[0]][0][:2], seg[nx[0]][1][:2]; o2 = b if a == k else a; L = L + [o2] if end else [o2] + L
        lines.append(np.array([pos[k] for k in L]))
    return lines


def straight(L, tol):
    """Douglas-Peucker"""
    keep = np.zeros(len(L), bool); keep[[0, -1]] = True; todo = [(0, len(L) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = L[b] - L[a]; q = L[a + 1:b] - L[a]; ln = np.linalg.norm(d); h = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / ln if ln > 1e-9 else np.linalg.norm(q, axis=1); k = int(h.argmax())
        if h[k] > tol: k += a + 1; keep[k] = True; todo += [(a, k), (k, b)]
    return L[keep]


def ufo():
    keep = os.path.join(CACHE, 'ufo-profile.npz')
    if not os.path.exists(keep):
        j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'ufo.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3)
        _, first, inv = np.unique(np.round(P, 6), axis=0, return_index=True, return_inverse=True); L = section(P[first], inv.reshape(-1)[F], math.radians(9 + 36)); np.savez(keep, *L)
    z = np.load(keep); L = [z[k] for k in z.files]; ln = [float(np.linalg.norm(np.diff(l, axis=0), axis=1).sum()) for l in L]; print('  ufo cuts:', sorted([(round(x, 2), len(l), l.min(0).round(3).tolist(), l.max(0).round(3).tolist()) for x, l in zip(ln, L)], reverse=True)[:6])
    q = straight(L[int(np.argmax(ln))], 0.0022); q = q if q[0, 1] > q[-1, 1] else q[::-1]; q[:, 0] = np.maximum(q[:, 0], 0); print('  the profile:', len(q), 'points', q.round(3).tolist())
    TOP, RIM, LOW, WELL, LINE = hexc(0xDCE6F5), hexc(0xF3F8FF), hexc(0x55648C), hexc(0x18203A), hexc(0x7F8FB4); P, C = [], []
    for i in range(len(q) - 1):
        (r0, y0), (r1, y1) = q[i], q[i + 1]
        if abs(r0) + abs(r1) < 1e-4: continue
        mr, my = (r0 + r1) / 2, (y0 + y1) / 2; l = math.hypot(r1 - r0, y1 - y0); c = WELL if mr < 0.53 and my > -0.2 and my < 0.262 else RIM if mr > 0.925 or (mr < 0.565 and my > 0.2) else LOW if my < 0.03 else TOP
        for k in range(STEPS):
            a, b = 2 * math.pi * k / STEPS, 2 * math.pi * (k + 1) / STEPS; A, B, D, E = (np.array([r * math.cos(t), y, r * math.sin(t)]) for r, y, t in ((r0, y0, a), (r1, y1, a), (r1, y1, b), (r0, y0, b)))
            for t in ((A, D, B), (A, E, D)):
                if np.linalg.norm(np.cross(t[1] - t[0], t[2] - t[0])) > 1e-9: P += t; C += [c] * 3
    m = plain(np.array(P), np.arange(len(P)).reshape(-1, 3), np.array(C)); out = np.cross(m['P'][1::3] - m['P'][::3], m['P'][2::3] - m['P'][::3]); mid = m['P'].reshape(-1, 3, 3).mean(1); rim = np.hypot(mid[:, 0], mid[:, 2]) > 0.92
    if (out[rim, 0] * mid[rim, 0] + out[rim, 2] * mid[rim, 2]).sum() < 0: m['F'] = m['F'][:, ::-1]   # (the rim looks outwards)
    m = LO.weld(creased(m, 34)); return solid(m), None


# ---------------------------------------------------------------- THE ASTRONAUT: his picture → five flat colours, none near white; a mask for the shader's arms (he has no rig)
# (R6, the owner: a WHITE suit, red bands, a gold visor whose lower half is dark, a light gray pack, the flag on the chest + on the pack: a blue corner, a few thick stripes. No name, no logo)
SUIT, BAND, GOLD, DARK, PACK, STRAP, COLLAR, BLUE = (hexc(h) for h in (0xD3D7E2, 0xD22436, 0xF2C84B, 0x1A2040, 0xAEB6CC, 0x8089A6, 0x8E9CCB, 0x2348B0))
def flag(x, y, z, w, h, back=False):
    """a small flag that stands off the cloth by 2 cm: five stripes + the blue corner (to the left of whoever looks at it), a thin dark frame"""
    e = -1 if back else 1; V, T, C = [], [], []
    def slab(x0, x1, y0, y1, d, c):
        n = len(V); q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        for a, b in [((0, 1, 2), None), ((0, 2, 3), None)]:
            for k in (a if e > 0 else a[::-1]): V.append((x + q[k][0], y + q[k][1], z + e * d)); C.append(c)
        for i in range(4):
            a, b = q[i], q[(i + 1) % 4]; r = [(a, d), (a, d - 0.05), (b, d - 0.05), (a, d), (b, d - 0.05), (b, d)]
            for (px, py), pz in (r if e > 0 else r[::-1]): V.append((x + px, y + py, z + e * pz)); C.append(c)
    f = 0.022; slab(-w / 2 - f, w / 2 + f, -h / 2 - f, h / 2 + f, 0.012, DARK)
    for i in range(5): slab(-w / 2, w / 2, h / 2 - (i + 1) * h / 5, h / 2 - i * h / 5, 0.024, SUIT if i % 2 else BAND)
    a, b = (-w / 2, -w / 2 + w * 0.46) if e > 0 else (w / 2 - w * 0.46, w / 2); slab(a, b, h / 2 - h * 0.6, h / 2, 0.034, BLUE)
    return np.array(V, float), np.array(C, float)
def astronaut():
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'astronaut.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); uv = LO.acc(j, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3)
    tex = np.asarray(LO.image_of(j, bn, 0), float) / 255; H, W = tex.shape[:2]; votes = np.zeros((len(F), 3))
    for b in ((1 / 3, 1 / 3, 1 / 3), (0.6, 0.2, 0.2), (0.2, 0.6, 0.2), (0.2, 0.2, 0.6)):
        q = sum(uv[F[:, k]] * b[k] for k in range(3)); c = tex[np.clip((q[:, 1] * H).astype(int), 0, H - 1), np.clip((q[:, 0] * W).astype(int), 0, W - 1)]; lum = c.mean(1); k = np.where((lum < 0.24) & (c[:, 2] < 0.5), 2, np.where((c[:, 2] - c[:, 0] > 0.36) & (c[:, 0] < 0.42), 1, 0)); votes[np.arange(len(F)), k] += 1
    kind = votes.argmax(1); inv = by_place(P); T = inv[F]; E = {}
    mid = P[F].mean(1); kind[(kind == 2) & ~((mid[:, 1] > 0.25) & (mid[:, 2] > 0.05))] = 1   # (dark = the visor alone); its two white glints are glass too
    kind[(np.abs(mid[:, 0]) < 0.2) & (np.abs(mid[:, 1] - 0.62) < 0.15) & (mid[:, 2] > 0.24)] = 2
    for f in range(len(T)):
        for q in range(3): a, b = int(T[f, q]), int(T[f, (q + 1) % 3]); E.setdefault((min(a, b), max(a, b)), []).append(f)
    nb = [[] for _ in range(len(T))]
    for L in E.values():
        for a in L: nb[a] += [b for b in L if b != a]
    for _ in range(6):   # (a face votes with its neighbours: clean edges)
        new = kind.copy()
        for f in range(len(T)):
            v = np.bincount(kind[nb[f]], minlength=3) if nb[f] else np.zeros(3); v[kind[f]] += 0.5; new[f] = v.argmax()
        kind = new
    # (the visor's lower half is dark: cut along a shallow curve, as the ground would lie in it)
    vis = P[F[kind == 2]].reshape(-1, 3); vy = (vis[:, 1].min() + vis[:, 1].max()) / 2; tag = np.arange(len(F)); P, F2, _ = split_at(P, F, P[:, 1] - vy + 0.02 - 0.5 * P[:, 0] ** 2); src = []; i = 0
    for f in F:   # (which face a cut one came from: split_at keeps their order)
        v = P[f, 1] - vy + 0.02 - 0.5 * P[f, 0] ** 2; v = np.where(np.abs(v) < 1e-5, 1e-5, v) > 0; src += [i] * (1 if v.all() or not v.any() else 3); i += 1
    F, kind = F2, kind[np.array(src)]; mid = P[F].mean(1)
    pal = np.stack([SUIT, BAND, GOLD]); c = pal[kind]; c[(kind == 2) & (mid[:, 1] - vy + 0.02 - 0.5 * mid[:, 0] ** 2 < 0)] = DARK; pack = (mid[:, 2] < -0.17) & (np.abs(mid[:, 1] - 0.12) < 0.42); c[pack & (kind == 0)] = PACK; c[(kind == 1) & (mid[:, 2] < -0.085) & (mid[:, 1] > -0.4) & (np.abs(mid[:, 0]) < 0.40)] = STRAP; c[(kind == 1) & (mid[:, 1] > 0.33) & (np.abs(mid[:, 0]) < 0.25)] = COLLAR; c[(kind == 1) & (mid[:, 1] > 0.5)] = SUIT
    idx = F.reshape(-1); m = plain(P[idx], np.arange(len(idx)).reshape(-1, 3), np.round(np.repeat(c, 3, 0) * 255) / 255); m = LO.decimate(m, 2900); m = LO.weld(creased(m, 62))
    P = m['P']; P[:, 1] -= P[:, 1].min(); s = 2.3 / P[:, 1].max(); P *= s; P[:, 2] -= P[:, 2].max(); m['P'] = P
    # the shoulder mask: 0 the body … 127 the left arm (x > 0) · 128 … 255 the right one, eased in over the shoulder
    ax = np.abs(P[:, 0]); y = P[:, 1]; k = smooth(0.30, 0.44, ax + (1.45 - y) * 0.16) * (y > 0.62) * (y < 1.72) * (ax > 0.28); k *= 1 - (y < 1.0) * (ax < 0.42); part = np.where(P[:, 0] > 0, np.round(k * 127), 128 + np.round(k * 127)); part[k <= 0.004] = 0
    m['PART'] = part.astype(np.int64); m = solid(m); P = m['P']
    chest = P[(np.abs(P[:, 0]) < 0.2) & (np.abs(P[:, 1] - 1.33) < 0.17), 2].max(); pk = P[(np.abs(P[:, 0]) < 0.3) & (np.abs(P[:, 1] - 1.35) < 0.3), 2].min(); parts = [flag(0.0, 1.335, chest, 0.42, 0.29), flag(0.0, 1.40, pk, 0.5, 0.34, True)]; print('  the flags at z', round(float(chest), 3), round(float(pk), 3))
    V = np.concatenate([v for v, _ in parts]); q = plain(V, np.arange(len(V)).reshape(-1, 3), np.round(np.concatenate([c for _, c in parts]) * 255) / 255); q['N'] = np.repeat(unit(np.cross(V[1::3] - V[::3], V[2::3] - V[::3])), 3, 0); n = len(P)
    out = plain(np.concatenate([P, V]), np.concatenate([m['F'], q['F'] + n]), np.concatenate([m['COL'], q['COL']])); out['N'] = np.concatenate([m['N'], q['N']]); return out, np.concatenate([m['PART'].astype(np.uint8), np.zeros(len(V), np.uint8)])


# ---------------------------------------------------------------- THE BUGGY: the free rover's body, drawn to the hit box (its wheels: made in code, they turn)
def buggy():
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'free', 'rover-quaternius-cc0.glb'))); n = j['nodes'][5]; pr = j['meshes'][n['mesh']]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64) * 100; uv = LO.acc(j, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3)
    P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)   # (its node lies it down: −90° about x)
    tex = np.asarray(LO.image_of(j, bn, 0), float) / 255; H, W = tex.shape[:2]; q = uv[F].mean(1); c = tex[np.clip((q[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((q[:, 0] % 1 * W).astype(int), 0, W - 1)]; pc = pieces(P, F); mid = P[F].mean(1); keep = np.ones(len(F), bool); names = []
    for p in range(pc.max() + 1):
        f = pc == p; lo, hi = P[F[f]].min((0, 1)), P[F[f]].max((0, 1)); names.append((p, int(f.sum()), lo.round(2).tolist(), hi.round(2).tolist(), (c[f].mean(0) * 255).astype(int).tolist()))
    if 'list' in OPT: [print(x) for x in names]
    return P, F, c, pc, mid


def finish_buggy():
    P, F, c, pc, mid = buggy(); lum = c.mean(1); yel = (c[:, 0] - c[:, 2]) > 0.25; hi = P[F].max(1)[:, 1]
    keep = hi <= 2.95   # (the antennas + the little dish off the roof: nothing thin above the box)
    F, c, lum, yel, mid = F[keep], c[keep], lum[keep], yel[keep], mid[keep]
    BLUE, BLUE2, GLASS, IRON, LAMP = hexc(0x5AA0FF), hexc(0x2F72E6), hexc(0x10163A), hexc(0x2A3558), hexc(0xFFE9A0); col = np.tile(BLUE, (len(F), 1)); col[lum < 0.48] = BLUE2; col[lum < 0.3] = GLASS; col[(lum >= 0.3) & (mid[:, 1] < 1.0)] = IRON; col[yel] = LAMP
    lo, hi = P[F].min((0, 1)), P[F].max((0, 1)); print('  the rover body', lo.round(2), hi.round(2)); w, h, l = hi - lo; Q = P.copy()
    Q[:, 0] = (P[:, 0] - (lo[0] + hi[0]) / 2) * 1.24 / w; Q[:, 1] = 0.36 + (P[:, 1] - lo[1]) * 2.06 / h; Q[:, 2] = (P[:, 2] - hi[2]) * 2.34 / l
    idx = F.reshape(-1); m = plain(Q[idx], np.arange(len(idx)).reshape(-1, 3), np.repeat(col, 3, 0)); n0 = len(F)
    if n0 > 2300: m = LO.decimate(m, 2300)
    m = LO.weld(creased(m, 34)); return solid(m), None


# ---------------------------------------------------------------- THE FARM'S TWO (R5): the cow (550,000 triangles, a picture) + the crop duster (19,000, one piece)
def vote(kind, F, P, rounds=6, n=8):
    """a face votes with its neighbours: clean edges between two colours"""
    T = by_place(P)[F]; a = np.concatenate([T[:, 0], T[:, 1], T[:, 2]]); b = np.concatenate([T[:, 1], T[:, 2], T[:, 0]]); f = np.tile(np.arange(len(F)), 3); key = np.minimum(a, b) * (T.max() + 1) + np.maximum(a, b); o = np.argsort(key, kind='stable'); k, g = key[o], f[o]; same = np.nonzero(k[1:] == k[:-1])[0]; x, y = g[same], g[same + 1]
    for _ in range(rounds):
        v = np.zeros((len(F), n)); np.add.at(v, (x, kind[y]), 1); np.add.at(v, (y, kind[x]), 1); v[np.arange(len(F)), kind] += 0.5; kind = v.argmax(1)
    return kind


def coarse(P, N, h, col):
    """a closed new skin over a model too fine to collapse: how far each point of a grid lies outside (by the nearest corner + its normal), then the surface where that is 0, cut out of
    six tetrahedra a cube: never a hole, never an edge with three faces. → P, F, the color there"""
    lo = P.min(0) - 4 * h; n = np.ceil((P.max(0) - lo) / h).astype(int) + 5; size = int(n.prod()); at = lambda I: (I[:, 0] * n[1] + I[:, 1]) * n[2] + I[:, 2]; base = np.round((P - lo) / h).astype(np.int64); best = np.full(size, 9.0); who = np.full(size, -1, np.int64); w = np.zeros(size); C = np.zeros((size, 3)); off = [(a, b, c) for a in range(-2, 3) for b in range(-2, 3) for c in range(-2, 3) if a * a + b * b + c * c < 9]
    for o in off:
        I = base + o; d = ((I * h + lo - P) ** 2).sum(1); g = at(I); np.minimum.at(best, g, d); hit = d <= best[g]; who[g[hit]] = np.nonzero(hit)[0]; k = np.exp(-d / (h * h * 0.5)); w += np.bincount(g, k, size); C += np.stack([np.bincount(g, k * col[:, c], size) for c in range(3)], 1)
    G = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3); X = G * h + lo; f = np.zeros(size); q = who >= 0; f[q] = ((X[q] - P[who[q]]) * N[who[q]]).sum(1); C[q] /= w[q][:, None].clip(1e-9); f[q & (np.abs(f) < 1e-7)] = 1e-7
    A = f.reshape(n); known = q.reshape(n); last = np.ones(n[1:])   # (what no corner is near: the same side as the last point before it)
    for x in range(n[0]): A[x] = np.where(known[x], A[x], np.sign(last) * h); last = A[x]
    f = A.reshape(-1); cube = G[(G < n - 1).all(1)]; T = []
    for a, b in ((0, 1), (1, 0), (0, 2), (2, 0), (1, 2), (2, 1)):
        e = np.eye(3, dtype=np.int64); t = np.stack([at(cube), at(cube + e[a]), at(cube + e[a] + e[b]), at(cube + 1)], 1); T.append(t if (b - a) % 3 == 1 else t[:, [0, 2, 1, 3]])
    T = np.concatenate(T); ins = f[T] < 0; c = ins.sum(1); out = []; edge = lambda t, a, b: np.sort(np.stack([t[:, a], t[:, b]], 1), 1)
    for k in range(4):
        r = [x for x in range(4) if x != k]; r = r if k % 2 == 0 else [r[0], r[2], r[1]]; t = T[(c == 1) & ins[:, k]]; out.append(np.stack([edge(t, k, x) for x in r], 1)); t = T[(c == 3) & ~ins[:, k]]; out.append(np.stack([edge(t, k, x) for x in r[::-1]], 1))
    for a, b, x, y in ((0, 1, 2, 3), (0, 2, 3, 1), (0, 3, 1, 2), (1, 2, 0, 3), (1, 3, 2, 0), (2, 3, 0, 1)): t = T[(c == 2) & ins[:, a] & ins[:, b]]; u = [edge(t, a, x), edge(t, a, y), edge(t, b, y), edge(t, b, x)]; out += [np.stack([u[0], u[1], u[2]], 1), np.stack([u[0], u[2], u[3]], 1)]
    E = np.concatenate(out); u, F = np.unique(E.reshape(-1, 2), axis=0, return_inverse=True); F = F.reshape(-1, 3); k = np.clip(f[u[:, 0]] / (f[u[:, 0]] - f[u[:, 1]]), 0.04, 0.96)[:, None]; V = X[u[:, 0]] * (1 - k) + X[u[:, 1]] * k; cc = C[u[:, 0]] * (1 - k) + C[u[:, 1]] * k
    big = pieces(V, F); big = big == np.bincount(big).argmax(); F = F[big]; use, F = np.unique(F, return_inverse=True); V, cc = V[use], cc[use]; F = F.reshape(-1, 3); q = V[F]; vol = (np.cross(q[:, 0], q[:, 1]) * q[:, 2]).sum(); return V, (F if vol > 0 else F[:, ::-1]), cc


def relax(P, F, rounds, k=0.5):
    """a corner moves toward the middle of its neighbours and half back (the steps of the cubes go, the size stays)"""
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); d = np.bincount(e.reshape(-1), minlength=len(P))[:, None].clip(1)
    for i in range(rounds * 2): S = np.zeros_like(P); np.add.at(S, e[:, 0], P[e[:, 1]]); np.add.at(S, e[:, 1], P[e[:, 0]]); P = P + (S / d - P) * (k if i % 2 == 0 else -k * 1.04)
    return P


def split_at(P, F, v, *fields):
    """every triangle the line v = 0 runs through is cut along it → P, F, which side a face is on, the fields"""
    v = np.where(np.abs(v) < 1e-5, 1e-5, v); P = list(P); X = [list(f) for f in fields]; made, out, side = {}, [], []
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in made: t = np.clip(v[a] / (v[a] - v[b]), 0.06, 0.94); made[k] = len(P); P.append(P[a] + (P[b] - P[a]) * t); [x.append(x[a] + (x[b] - x[a]) * t) for x in X]
        return made[k]
    for f in F:
        s = v[f] > 0
        if s.all() or not s.any(): out.append(list(f)); side.append(bool(s[0])); continue
        i = int(np.nonzero(s == (s.sum() == 1))[0][0]); a, b, c = int(f[i]), int(f[(i + 1) % 3]), int(f[(i + 2) % 3]); d, e = cut(a, b), cut(a, c); out += [[a, d, e], [d, b, c], [d, c, e]]; side += [bool(s[i]), not s[i], not s[i]]
    return (np.array(P), np.array(out), np.array(side)) + tuple(np.array(x) for x in X)


def islands(kind, F, P, least):
    """a spot of one colour smaller than `least` faces takes the colour round it"""
    T = by_place(P)[F]
    for c in np.unique(kind):
        f = np.nonzero(kind == c)[0]; root = np.arange(T.max() + 1)
        while True:
            m = root[T[f]].min(1); new = root.copy(); [np.minimum.at(new, T[f][:, k], m) for k in range(3)]; new = new[new]
            if (new == root).all(): break
            root = new
        p = root[T[f, 0]]; u, n = np.unique(p, return_counts=True)
        for q in u[n < least]: g = f[p == q]; at = np.isin(T, T[g]).any(1) & (kind != c); kind[g] = np.bincount(kind[at]).argmax() if at.any() else c
    return kind


def paint(P, F, kind, pal, tris, deg):
    idx = F.reshape(-1); m = plain(P[idx], np.arange(len(idx)).reshape(-1, 3), np.round(np.repeat(pal[kind], 3, 0) * 255) / 255); m = LO.decimate(m, tris); return m if deg is None else LO.weld(creased(m, deg))


# (her white: the lightest of the three steps is E6EAF6 (R6); pure white belongs to the edges)
lit = lambda h: (hexc(h) - 0.045) / 1.08
COW = np.stack([lit(0xE6EAF6), hexc(0x141627), hexc(0xFF8FB0), hexc(0x6D7396), hexc(0x141627), hexc(0xB8647E)])   # white · black · pink · the lids · pupils + hooves · inside her ears
def cow():
    keep = os.path.join(CACHE, 'cow-skin.npz')
    if not os.path.exists(keep):
        j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'cow.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); uv = LO.acc(j, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3); tex = np.asarray(LO.image_of(j, bn, 0), float) / 255; H, W = tex.shape[:2]
        c = tex[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)][:, :3]; P, F, c = coarse(P, smooth_normals(P, F), 0.02, c); np.savez(keep, P=P, F=F, c=c)
    z = np.load(keep); P, F, c = z['P'], z['F'], z['c']; print('  cow, coarse:', len(F), 'triangles', P.min(0).round(3), P.max(0).round(3))
    lum = c @ np.array([0.3, 0.59, 0.11]); pink = c[:, 0] - c[:, 1:].mean(1)
    # ---- her eyes: too small for the picture to survive: their places are read from the lids' brown, the patch round them is closed black, they are made new
    lid = (c[:, 0] - c[:, 2] > 0.035) & (lum > 0.28) & (lum < 0.62) & (P[:, 2] > 0.55) & (P[:, 1] > 0.37) & (P[:, 1] < 0.47) & (pink < 0.09); N = smooth_normals(P, F); eyes = []
    for s in (P[:, 0] < 0.145, P[:, 0] >= 0.145): q = lid & s; at = np.median(P[q], 0); q = q & (np.linalg.norm(P - at, axis=1) < 0.06); eyes.append((P[q].mean(0) - [0, 0.014, 0], unit(N[q].mean(0))))
    print('  her eyes:', [(a.round(3).tolist(), n.round(2).tolist()) for a, n in eyes])
    for a, _ in eyes: r = np.linalg.norm(P - a, axis=1) < 0.085; lum[r] = 0.05; pink[r] = 0
    ease = lambda f, r: relax(np.stack([f, f, f], 1), F, r)[:, 0]; L, K = ease(lum, 2) - 0.42, ease(pink, 2) - 0.13; P = relax(P, F, 2)
    # ---- her head looks straight ahead (the view turns it): the neck's share k, the turn about its foot
    NECK = np.array([0.0, 0.1, 0.50]); share = lambda P: smooth(0.40, 0.66, P[:, 2] + 0.10 * (P[:, 1] - 0.2)) * smooth(-0.02, 0.16, P[:, 1]); nose = P[P[:, 2] > 0.90].mean(0); yaw = math.atan2(nose[0], nose[2] - NECK[2]); print('  her nose', nose.round(3), 'turned by', round(yaw, 3))
    def straight_on(P, k=None):
        a = -yaw * (share(P) if k is None else k); q = P - NECK; return np.stack([q[:, 0] * np.cos(a) + q[:, 2] * np.sin(a), q[:, 1], -q[:, 0] * np.sin(a) + q[:, 2] * np.cos(a)], 1) + NECK
    made = []
    for a, n in eyes:
        t = unit(np.cross([0, 1, 0], n)); up = np.cross(n, t)
        for kind, r, flat, off, half in ((0, 0.056, 0.45, (0, 0, 0), 0), (4, 0.027, 0.35, (0.006, -0.008, 0.017), 0), (3, 0.062, 0.5, (0, 0.002, 0.001), 1)):   # (the eye, what she looks with, the heavy lid: half a ball over it)
            g, h = 12, 6; V = [];
            for i in range(h + 1):
                for k in range(g): b = math.pi * i / h; l = 2 * math.pi * k / g; V.append((math.sin(b) * math.cos(l), math.cos(b), math.sin(b) * math.sin(l)))
            V = np.array(V); V[:, 1] = np.maximum(V[:, 1], 0.12) if half else V[:, 1]; T = [(i * g + k, i * g + (k + 1) % g, (i + 1) * g + k) for i in range(h) for k in range(g)] + [(i * g + (k + 1) % g, (i + 1) * g + (k + 1) % g, (i + 1) * g + k) for i in range(h) for k in range(g)]; V = V[:, [0]] * r * t + V[:, [1]] * r * 0.92 * up + V[:, [2]] * r * flat * n + a + off[0] * t + off[1] * up + off[2] * n; made.append((straight_on(V, np.ones(len(V))), np.array(T), kind))
    P = straight_on(P)
    P, F, _, L, K = split_at(P, F, L, L, K); P, F, _, L, K = split_at(P, F, np.where(L < -0.25, -0.1, K), L, K); mid = P[F].mean(1); kind = np.where(L[F].mean(1) < 0, 1, 0); kind[(K[F].mean(1) > 0) & (L[F].mean(1) > -0.25)] = 2; kind = islands(vote(kind, F, P, 4), F, P, 260); kind[(kind == 1) & (mid[:, 1] < -0.515)] = 4; kind[(kind == 2) & (mid[:, 1] > 0.36)] = 5
    print('  cut along her patches:', len(F)); m = paint(P, F, kind, COW, 2620, None); parts = [m]
    for V, T, k in made:
        ok = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-7; T = T[ok]; q = V[T]; c0 = V.mean(0); out = ((np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]) * (q.mean(1) - c0)).sum(1) < 0); T[out] = T[out][:, ::-1]; idx = T.reshape(-1); parts.append(plain(V[idx], np.arange(len(idx)).reshape(-1, 3), np.tile(np.round(COW[k] * 255) / 255, (len(idx), 1))))
    P = np.concatenate([p['P'] for p in parts]); C = np.concatenate([p['COL'] for p in parts]); n = np.cumsum([0] + [len(p['P']) for p in parts]); F = np.concatenate([p['F'] + n[i] for i, p in enumerate(parts)]); k = np.concatenate([share(P[:n[1]]), np.ones(n[-1] - n[1])])
    m = plain(P, F, C); m['K'] = k; m['N'] = smooth_normals(P, F); inv = by_place(P)
    for _ in range(7):   # (a three-step light shows every dent of a small mesh: her normals are smoothed over their neighbours)
        A = np.zeros((inv.max() + 1, 3)); T = inv[F]; Np = np.zeros_like(A); Np[inv] = m['N']; A += Np
        for a, b in ((0, 1), (1, 2), (2, 0)): np.add.at(A, T[:, a], Np[T[:, b]] * 0.5); np.add.at(A, T[:, b], Np[T[:, a]] * 0.5)
        m['N'] = unit(A)[inv]
    # ---- her size: back at 1.4 m, 2.2 m long, her nose at z = 0
    P = m['P']; P[:, 1] -= P[:, 1].min(); back = P[(np.abs(P[:, 2]) < 0.25) & (np.abs(P[:, 0]) < 0.1), 1].max(); s = np.array([1.17, 1.4 / back, 2.2 / (P[:, 2].max() - P[:, 2].min())]); P *= s; z1 = P[:, 2].max(); P[:, 2] -= z1; m['N'] = unit(m['N'] / s)
    m['PART'] = np.round(m['K'] * 255).astype(np.int64); m = solid(LO.weld(m)); pivot = NECK * s - [0, 0, z1]; print('  the neck turns about z =', round(float(pivot[2]), 3), '· her back', round(1.4, 2), 'her head', P[:, 1].max().round(3)); return m, m['PART'].astype(np.uint8)


def cropduster():
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'cropduster.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); P = np.stack([P[:, 2], P[:, 1], -P[:, 0]], 1); uv = LO.acc(j, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3)   # (its nose looks along -x in the file)
    tex = np.asarray(LO.image_of(j, bn, 0), float) / 255; H, W = tex.shape[:2]; votes = np.zeros((len(F), 8))
    for b in ((1 / 3, 1 / 3, 1 / 3), (0.6, 0.2, 0.2), (0.2, 0.6, 0.2), (0.2, 0.2, 0.6)):
        q = sum(uv[F[:, k]] * b[k] for k in range(3)); c = tex[np.clip((q[:, 1] * H).astype(int), 0, H - 1), np.clip((q[:, 0] * W).astype(int), 0, W - 1)][:, :3]; votes[np.arange(len(F)), np.where(c[:, 2] - c[:, 0] > 0.15, 1, np.where(c[:, 0] - c[:, 2] > 0.25, 0, 2))] += 1
    kind = vote(votes.argmax(1), F, P, 4); mid = P[F].mean(1); kind[(kind == 2) & (mid[:, 2] > 0.66)] = 3
    # ---- wheels + legs off: all that hangs below the lower wing, and the stubs before it that stand off the round body; the holes are closed
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; off = ((y < -0.197) & (x > 0.12) & (z > -0.35)) | ((z > 0.15) & (y < -0.06) & (np.hypot(x, y - 0.10) > 0.262) & (x < 0.34) & (z > 0.395)) | (y < -0.235); keep = ~off[F].any(1); F, kind = F[keep], kind[keep]
    inv = by_place(P); big = pieces(P, F); big = big == np.bincount(big).argmax(); F, kind = F[big], kind[big]; T = inv[F]; rep = np.zeros(inv.max() + 1, np.int64); rep[inv] = np.arange(len(P)); E = {}
    for f in T:
        for k in range(3): E[(int(f[k]), int(f[(k + 1) % 3]))] = 1
    nx = {b: a for (a, b) in E if (b, a) not in E}; P = list(P); add = []; seen = set()
    for a in sorted(nx):
        if a in seen: continue
        L = [a]; seen.add(a); b = nx[a]
        while b != a and b in nx and b not in seen: L.append(b); seen.add(b); b = nx[b]
        if len(L) > 2: P.append(np.mean([P[rep[q]] for q in L], 0)); add += [(rep[L[i]], rep[L[(i + 1) % len(L)]], len(P) - 1) for i in range(len(L))]
    P = np.array(P); print('  the plane: holes closed with', len(add), 'triangles'); F = np.concatenate([F, np.array(add)]); kind = np.concatenate([kind, np.zeros(len(add), np.int64)])
    YEL, BLU, GLA, NOS = hexc(0xFFE01A), hexc(0x1F55E0), hexc(0x10163A), hexc(0x55648C); m = paint(P, F, kind, np.stack([YEL, BLU, GLA, NOS]), 3000, 48)
    # ---- its size: wing to wing 1.5 m in height, evenly; then the wings alone are drawn out to 7.4 m (their tips + struts keep their width)
    P = m['P']; wing = np.abs(P[:, 0]) > 0.45; w = wing & (P[:, 2] > -0.25); lo, hi = P[w, 1].min(), P[w, 1].max(); s = 1.5 / (hi - lo); P = P * s; P[:, 1] += 1.53 - lo * s; P[:, 1] = np.maximum(P[:, 1], 1.53); P[:, 2] -= P[:, 2].max(); ax = np.abs(P[:, 0]); half = ax[w].max(); pull = 3.7 - half; q = np.array([0.50, 0.90, 1.24, 1.60, half]); to = np.array([0.50, 0.90 + pull * 0.55, 1.24 + pull * 0.55, 1.60 + pull, 3.7]); on = (P[:, 2] > (-0.25 - m['P'][:, 2].max()) * s) & (ax > 0.5); P[on, 0] = np.sign(P[on, 0]) * np.interp(ax[on], q, to)
    # (R6: thicker wings, to be seen from the front: the lower one grows upward, the upper one downward; the height of the whole stays)
    top = P[:, 1].max(); y = np.interp(P[:, 1], [1.53, 1.83, top - 0.30, top], [1.53, 2.00, top - 0.47, top]); k = np.where(P[:, 1] > top - 0.34, 1.0, smooth(0.30, 0.50, np.abs(P[:, 0]))) * (P[:, 2] > (-0.25 - m['P'][:, 2].max()) * s); P[:, 1] += (y - P[:, 1]) * k; m['P'] = P
    m = solid(m); print('  the plane:', P.min(0).round(3), P.max(0).round(3)); return m, None


# ---------------------------------------------------------------- THE COMBINE (R7, the owner's model: 20,000 triangles, one closed piece). Its red body stays; the thin + the ragged things go (both augers, the
# ladder, the rails, the mirrors, the treads, the 13 teeth, the lamps) and what has to read at 40 points is made new in the same places: seven teeth, two big lamps, four tires, the exhaust, the glass
CRED, CSHADE, CGLASS, CIRON, CRIM, CTEETH, CLAMP, CGLINT = (hexc(h) for h in (0xE0262F, 0x8E1230, 0x141A38, 0x1B1E3A, 0x6F78B8, 0xABB2CA, 0xFFF3B0, 0x3A4A86))
def hull(rings, color, caps=True):
    """rings of the same number of corners, one behind the other → a closed skin that looks outwards"""
    V, C = [], []; n = len(rings[0]); R = [np.array(r, float) for r in rings]; col = color if isinstance(color, list) else [color] * (len(R) + 1)
    def tri(a, b, c, k): V.extend((a, b, c)); C.extend([k] * 3)
    for i in range(len(R) - 1):
        for k in range(n): a, b, c, d = R[i][k], R[i][(k + 1) % n], R[i + 1][(k + 1) % n], R[i + 1][k]; tri(a, b, c, col[i]); tri(a, c, d, col[i])
    if caps:
        for r, k, turn in ((R[0], col[-2], 1), (R[-1], col[-1], 0)):
            m = r.mean(0)
            for i in range(n): a, b = r[i], r[(i + 1) % n]; tri(m, b, a, k) if turn else tri(m, a, b, k)
    V = np.array(V); C = np.array(C); q = V.reshape(-1, 3, 3); ok = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1) > 1e-9; q = q[ok]; C = C.reshape(-1, 3, 3)[ok]
    if (np.cross(q[:, 0], q[:, 1]) * q[:, 2]).sum() < 0: q = q[:, ::-1]
    return q.reshape(-1, 3), C.reshape(-1, 3)
def block(x0, x1, y0, y1, z0, z1, color, cut=0.0):
    """a box; `cut` = its upper edges cut off"""
    r = lambda y, c: [(x0 + c, y, z0 + c), (x1 - c, y, z0 + c), (x1 - c, y, z1 - c), (x0 + c, y, z1 - c)]
    return hull([r(y0, 0), r(y1 - cut, 0), r(y1, cut)] if cut else [r(y0, 0), r(y1, 0)], color)
def turned(pts, n, axis, at, colors, teeth=0.0):
    """a turned shape: [along, r] … about the axis x, y or z; `teeth` = every second pair of corners stands this much lower (a tire's tread)"""
    R = []
    for s, r in pts:
        L = []
        for k in range(n): a = 2 * math.pi * (k + 0.5) / n; q = r * (1 - teeth) if teeth and k % 4 > 1 and r > 0.45 else r; c, d = q * math.cos(a), q * math.sin(a); L.append({'x': (s, c, d), 'y': (d, s, c), 'z': (c, d, s)}[axis])
        R.append(np.array(L) + np.array(at))
    return hull(R, colors)
def combine():
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'combine.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); P = np.stack([P[:, 2], P[:, 1], -P[:, 0]], 1); uv = LO.acc(j, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3)   # (its nose looks along -x in the file)
    tex = np.asarray(LO.image_of(j, bn, 0), float)[:, :, :3] / 255; H, W = tex.shape[:2]; votes = np.zeros((len(F), 8))
    for b in ((1 / 3, 1 / 3, 1 / 3), (0.6, 0.2, 0.2), (0.2, 0.6, 0.2), (0.2, 0.2, 0.6)):
        q = sum(uv[F[:, k]] * b[k] for k in range(3)); c = tex[np.clip((q[:, 1] * H).astype(int), 0, H - 1), np.clip((q[:, 0] * W).astype(int), 0, W - 1)]; votes[np.arange(len(F)), np.where(c.max(1) - c.min(1) > 0.22, 0, 1)] += 1
    red = vote(votes.argmax(1), F, P, 2) == 0; F = F[red]; big = pieces(P, F); F = F[big == np.bincount(big).argmax()]
    # (the ladder + the rails: whatever is thinner than 2 cm behind the header)
    mid = P[F].mean(1); A, e1, e2 = P[F[:, 0]], P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]; n = unit(np.cross(e1, e2)); thin = np.zeros(len(F), bool)
    for f in np.nonzero(mid[:, 2] < 0.62)[0]:
        d = -n[f]; o = mid[f] + d * 1e-4; h = np.cross(d, e2); a = (e1 * h).sum(1); ok = np.abs(a) > 1e-14; i = 1 / np.where(ok, a, 1); s = o - A; u = i * (s * h).sum(1); q = np.cross(s, e1); v = i * (q @ d); t = i * (e2 * q).sum(1); g = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6); thin[f] = g.any() and t[g].min() < 0.019
    thin |= (np.abs(mid[:, 0]) > 0.285) & (mid[:, 1] < -0.02) & (mid[:, 2] > 0.03) & (mid[:, 2] < 0.34) & (np.abs(n[:, 2]) + np.abs(n[:, 1]) > 0.5)
    F = F[~thin]; big = pieces(P, F); cnt = np.bincount(big); F = F[cnt[big] > 120]
    # ---- its size: 3.4 wide, 3.1 high, 5.4 long, its nose at z = 0
    at = lambda p: np.array([p[0] * 3.4 / 1.156, (p[1] + 0.526) * 3.1 / 1.051, (p[2] - 0.951) * 5.4 / 1.611]); P = np.stack([at(p) for p in P]); idx = F.reshape(-1); m = plain(P[idx], np.arange(len(idx)).reshape(-1, 3), np.tile(np.round(CRED * 255) / 255, (len(idx), 1))); print('  the combine: its red body', len(F), 'triangles'); m = LO.decimate(m, 2190); V, C = [m['P'][m['F'].reshape(-1)]], [m['COL'][m['F'].reshape(-1)]]
    def add(q): V.append(q[0]); C.append(q[1])
    for s in (-1, 1):
        add(block(*sorted((s * 0.36, s * 0.87)), 1.60, 2.16, -5.22, -3.1, CRED, 0.06))                       # (where the augers lay: the deck goes on)
        add(turned([(0.69 * s, 0.66), (1.00 * s, 0.68), (1.06 * s, 0.60), (1.06 * s, 0.37), (1.07 * s, 0.33), (1.03 * s, 0.31)], 32, 'x', (0, 0.68, -2.12), [CIRON, CRIM, CIRON, CRIM, CIRON, CIRON, CIRON], 0.1)); add(turned([(0.69 * s, 0.50), (0.97 * s, 0.52), (1.02 * s, 0.46), (1.02 * s, 0.29), (1.03 * s, 0.25), (0.99 * s, 0.23)], 24, 'x', (0, 0.52, -4.71), [CIRON, CRIM, CIRON, CRIM, CIRON, CIRON, CIRON], 0.1))
        add(turned([(-1.52, 0.10), (-1.36, 0.19), (-1.285, 0.19)], 16, 'z', (s * 0.655, 1.20, 0), [CIRON, CIRON, CIRON, CIRON])); add(turned([(-1.30, 0.155), (-1.262, 0.15)], 16, 'z', (s * 0.655, 1.20, 0), CLAMP))   # (the lamps)
        add(block(*sorted((s * 0.47, s * 0.89)), 1.10, 1.30, -2.0, -1.40, CRED)); add(block(*sorted((s * 0.20, s * 0.46)), 2.27, 2.35, -1.06, -0.96, CLAMP)); add(block(*sorted((s * 0.56, s * 0.78)), 1.14, 1.38, -5.40, -5.2, CSHADE))   # (its foot · the small ones on the roof · the rear lights' place)
    add(block(-0.72, 0.72, 0.42, 1.22, -5.1, -1.75, CIRON)); add(block(-0.9, 0.9, 1.08, 1.22, -2.1, -1.35, CIRON))   # (under it + the cab's floor)
    add(hull([[(x, y, z) for x, z in ((-0.47, -2.0), (0.47, -2.0), (0.47, zf), (-0.47, zf))] for y, zf in ((1.24, -1.42), (2.26, -1.20))], CGLASS))
    for s in (-1, 1): add(hull([[(x, y, z) for x, z in ((s * 0.44, zf - 0.1), (s * 0.505, zf - 0.1), (s * 0.505, zf + 0.02), (s * 0.44, zf + 0.02))] for y, zf in ((1.22, -1.42), (2.28, -1.20))], CRED))
    q = lambda x, y: (x, y, -1.42 + (y - 1.24) * 0.2157 + 0.012); add((np.array([q(-0.33, 1.72), q(-0.22, 1.72), q(-0.02, 2.16), q(-0.33, 1.72), q(-0.02, 2.16), q(-0.13, 2.16)]), np.tile(CGLINT, (6, 1))))   # (one light across the glass)
    add(turned([(1.25, 0.15), (1.72, 0.15), (1.80, 0.105), (2.74, 0.105), (2.80, 0.145), (3.04, 0.145), (3.10, 0.12)], 14, 'y', (0.73, 0, -1.78), [CIRON, CIRON, CIRON, CIRON, CIRON, CRIM, CIRON, CIRON]))   # (the exhaust)
    add(block(-1.61, 1.61, 0.04, 0.20, -0.90, -0.47, CIRON)); add(block(-1.61, 1.61, 0.20, 0.34, -1.0, -0.56, CRED, 0.05)); add(block(-0.4, 0.4, 0.40, 0.50, -0.98, -0.90, CIRON)); add(block(-0.59, 0.59, 2.20, 2.42, -1.5, -1.04, CRED, 0.04))
    add(hull([[(x, y, z) for x, y in ((-0.40, a), (0.40, a), (0.40, c), (-0.40, c))] for z, a, c in ((-1.8, 0.45, 0.92), (-0.95, 0.25, 0.48))], CIRON))
    for i in range(-3, 4): x = i * 0.45; add(hull([[(x + a * 0.095, y, z) for a, y, z in ((-1, 0.05, -0.56), (1, 0.05, -0.56), (1, 0.25, -0.56), (-1, 0.25, -0.56))], [(x + a * 0.012, y, z) for a, y, z in ((-1, 0.03, -0.02), (1, 0.03, -0.02), (1, 0.055, -0.02), (-1, 0.055, -0.02))]], CTEETH))   # (seven teeth)
    V, C = np.concatenate(V), np.round(np.concatenate(C) * 255) / 255; m = LO.weld(creased(plain(V, np.arange(len(V)).reshape(-1, 3), C), 36)); return solid(m), None


# ---------------------------------------------------------------- THE METEOR (R7, the owner's model): on its end, shortened to 2.2 m, the side with the most cracks to the front (its cut-flat foot looks away). Its
# picture's orange is not used: the five main cracks, traced along the model's own grooves ([x, y, how wide] from point to point), go with the file, the view paints them (flight.js#ROCK_F)
CRACKS = [[(-0.05, -0.47, 0.060), (-0.11, -0.22, 0.064), (-0.18, -0.02, 0.080), (-0.17, 0.22, 0.078), (-0.25, 0.42, 0.060), (-0.25, 0.66, 0.056), (-0.32, 0.86, 0.014)], [(-0.17, 0.20, 0.06), (0.13, 0.20, 0.056), (0.28, 0.30, 0.072), (0.50, 0.28, 0.052), (0.60, 0.40, 0.014)],
          [(0.28, 0.30, 0.07), (0.19, 0.52, 0.054), (0.18, 0.64, 0.052), (0.0, 0.78, 0.056), (0.09, 0.93, 0.05), (0.22, 1.02, 0.014)], [(-0.18, -0.05, 0.07), (-0.38, -0.10, 0.058), (-0.50, -0.06, 0.052), (-0.64, -0.17, 0.014)], [(-0.05, -0.47, 0.058), (0.27, -0.65, 0.06), (0.58, -0.48, 0.014)]]
def meteor():
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'meteor.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3); P = np.stack([P[:, 2], P[:, 0], P[:, 1]], 1)
    lo, hi = P.min(0), P.max(0); P = (P - (lo + hi) / 2) / (hi - lo) * np.array([1.38, 2.2, 1.0]); inv = by_place(P); _, first = np.unique(inv, return_index=True); m = LO.decimate(plain(P[first], inv[F], np.tile(hexc(0x1E1A33), (len(first), 1))), 1500); m['COL'] = None
    return solid(LO.weld(creased(m, 24))), None


# ---------------------------------------------------------------- THE TAXI + THE BUS (R8, the owner's models: 20,000 triangles each, a closed body + four wheels). Only the body is simplified; the glass, the
# lamps, the grille, the bumpers + the wheels are made new in their places: collapsed with the body they tear, and the wheels eat the triangles. Their noses look along -x in the file
TYEL, TGLASS, TBUMP, TLAMP, TSIGN, TTIRE, TRIM, BRED = (hexc(h) for h in (0xFFD21A, 0x141A3A, 0x5A5C78, 0xFFF3B0, 0xFFE27A, 0x1B1E36, 0x6F78A8, 0xD0202E))
def car(name):
    """-> the corners, the faces of the body, which of them are glass, the four wheels [(middle), radius, half as wide]"""
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, name + '.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); P = np.stack([P[:, 2], P[:, 1], -P[:, 0]], 1); uv = LO.acc(j, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3)
    tex = np.asarray(LO.image_of(j, bn, 0), float)[:, :, :3] / 255; H, W = tex.shape[:2]; q = uv[F].mean(1); c = tex[np.clip((q[:, 1] * H).astype(int), 0, H - 1), np.clip((q[:, 0] * W).astype(int), 0, W - 1)]; p = pieces(P, F); big = np.bincount(p).argmax(); wheels = []
    for k in range(p.max() + 1):
        if k != big: w = P[F[p == k]].reshape(-1, 3); lo, hi = w.min(0), w.max(0); wheels.append(((lo + hi) / 2, (hi[1] - lo[1]) / 2, (hi[0] - lo[0]) / 2))
    on = p == big; return P, F[on], (c[on].max(1) < 0.42) & (c[on][:, 2] >= c[on][:, 0]), wheels
def around(pts, most):
    """the convex line round some points of a plane, at most `most` corners: the ones that matter least go first"""
    q = sorted(set((round(float(a), 5), round(float(b), 5)) for a, b in pts)); turn = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); half = []
    for run in (q, q[::-1]):
        L = []
        for x in run:
            while len(L) > 1 and turn(L[-2], L[-1], x) <= 0: L.pop()
            L.append(x)
        half += L[:-1]
    while len(half) > most: i = min(range(len(half)), key=lambda k: abs(turn(half[k - 1], half[k], half[(k + 1) % len(half)]))); half.pop(i)
    return half
def pane(Q, n, color, most=6, out=0.014, grow=1.0):
    """one flat pane over the glass `Q` (points), looking along n"""
    n = unit(np.array(n, float)); a = unit(np.cross([0, 1, 0], n)); b = np.cross(n, a); L = np.array(around(np.stack([Q @ a, Q @ b], 1), most)); L = L.mean(0) + (L - L.mean(0)) * grow; d = (Q @ n).max() + out; R = L[:, :1] * a + L[:, 1:] * b + n * d; V = []
    for i in range(1, len(R) - 1): V += [R[0], R[i], R[i + 1]]
    V = np.array(V); V = V if np.cross(V[1] - V[0], V[2] - V[0]) @ n > 0 else V.reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3); return V, np.tile(color, (len(V), 1))
def wheel(at, r, half, side, n=14):
    """a tire with its rim, the round side outwards"""
    x = lambda k: side * half * k; return turned([(x(-1), r), (x(0.8), r), (x(1), r * 0.88), (x(1), r * 0.55)], n, 'x', (at[0], at[1], at[2]), [TTIRE, TTIRE, TTIRE, TTIRE, TRIM])
def rounded(c, a, b, ha, hb, color, out):
    """a pane with its four corners cut: its middle, its two directions, half its size"""
    n = unit(np.cross(a, b)); return pane(np.array([c + a * x * ha + b * y * hb for x, y in ((-1, -0.84), (-1, 0.84), (-0.86, 1), (0.86, 1), (1, 0.84), (1, -0.84), (0.86, -1), (-0.86, -1))]), n, color, 8, out)
def finish(parts, deg=36):
    V, C = np.concatenate([p[0] for p in parts]), np.round(np.concatenate([p[1] for p in parts]) * 255) / 255; return solid(LO.weld(creased(plain(V, np.arange(len(V)).reshape(-1, 3), C), deg)))
def shell(P, F, color, tris):
    """the body alone, one color, collapsed -> its corners + their color"""
    idx = F.reshape(-1); m = LO.decimate(plain(P[idx], np.arange(len(idx)).reshape(-1, 3), np.tile(np.round(color * 255) / 255, (len(idx), 1))), tris); return m['P'][m['F'].reshape(-1)], m['COL'][m['F'].reshape(-1)]
def taxi():
    P, F, glass, wheels = car('taxi'); x, y = np.abs(P[:, 0]), P[:, 1]; sign = (y > 0.2435) & (x < 0.18); P[sign, 1] = 0.2435; ear = (x > 0.352) & (y > 0.0); P[ear, 0] = np.sign(P[ear, 0]) * 0.352   # (its sign + its mirrors are pressed flat, so the body stays closed; new ones below)
    K = np.array([1.62 / 0.716, 1.50 / 0.585, 4.2 / 1.904]); at = lambda p: (np.asarray(p, float) + np.array([0, 0.340, -0.952])) * K; S = at(P); parts = [shell(S, F, TYEL, 980)]
    # ---- every window: an island of glass with a size -> one flat pane, as it looks out (both sides from the left one: they are the same)
    g = F[glass & (P[F].mean(1)[:, 1] > 0.045)]; isle = pieces(P, g); fn = np.cross(S[g[:, 1]] - S[g[:, 0]], S[g[:, 2]] - S[g[:, 0]])
    for k in range(isle.max() + 1):
        q = isle == k; n = fn[q].sum(0); size = np.linalg.norm(n) / 2
        if size < 0.03: continue
        n = unit(n); Q = S[g[q]].reshape(-1, 3); print('    a window', size.round(2), n.round(2), Q.mean(0).round(2))
        if abs(n[0]) < 0.5: parts.append(pane(Q, (0, n[1], n[2]), TGLASS, 6, 0.004))
        elif n[0] > 0:
            for s in (-1, 1): parts.append(pane(Q * np.array([s, 1, 1]), n * np.array([s, 1, 1]), TGLASS, 6, 0.004))
    for s in (-1, 1):
        for w, r, h in wheels:
            if w[0] * s > 0: c = at(w); parts.append(wheel((s * 0.70, c[1], c[2]), 0.335, 0.115, s))
        parts.append(block(*sorted((s * 0.27, s * 0.775)), 0.60, 0.90, -0.16, -0.040, TBUMP)); parts.append(block(*sorted((s * 0.295, s * 0.75)), 0.622, 0.878, -0.10, -0.022, TLAMP)); parts.append(block(*sorted((s * 0.76, s * 0.845)), 0.97, 1.07, -1.58, -1.46, TYEL))
    parts.append(block(-0.27, 0.27, 0.60, 0.90, -0.16, -0.034, TGLASS)); [parts.append(block(-0.25, 0.25, y, y + 0.032, -0.10, -0.020, TBUMP)) for y in (0.66, 0.735, 0.81)]
    for a, b in ((-0.20, 0.0), (-4.2, -4.0)): parts.append(block(-0.83, 0.83, 0.34, 0.55, a, b, TBUMP, 0.03))
    parts += [block(-0.62, 0.62, 0.22, 0.36, -4.0, -0.25, TTIRE), block(-0.17, 0.17, 1.47, 1.60, -2.22, -2.06, TSIGN, 0.03)]; return finish(parts), None
def bus():
    P, F, glass, wheels = car('bus'); ky = 3.9 / 1.196; K = np.array([1.9 / 0.784, ky, ky]); S = (P + np.array([0, 0.596, -0.952])) * K; mid0 = P[F].mean(1); N = unit(np.cross(S[F[:, 1]] - S[F[:, 0]], S[F[:, 2]] - S[F[:, 0]])); g = lambda q: S[F[q & glass]].reshape(-1, 3); more = 9.4 - 1.904 * ky; parts = []
    # ---- where its windows are: the middle ones of a side (one a deck), its four in front
    side = [g((N[:, 0] > 0.6) & (mid0[:, 1] > y0) & (mid0[:, 1] < y1) & (np.abs(mid0[:, 2] - 0.0) < 0.14)) for y0, y1 in ((-0.2, 0.13), (0.2, 0.55))]; allz = g((N[:, 0] > 0.6) & (mid0[:, 1] > 0.2))[:, 2]; first, last = allz.max() - 0.5 * (side[1][:, 2].max() - side[1][:, 2].min()), allz.min() + 0.5 * (side[1][:, 2].max() - side[1][:, 2].min())
    front = [(s, y0, y1, g((N[:, 2] > 0.6) & (mid0[:, 0] * s > 0) & (mid0[:, 1] > y0) & (mid0[:, 1] < y1))) for s in (-1, 1) for y0, y1 in ((-0.2, 0.13), (0.2, 0.55))]
    # ---- the window frames are filled: the sides + the front become flat there, so nothing is left to tear; then the plain middle is drawn out to its 9.4 m (the windows are set anew, one after the other)
    def fill(ax, sgn, on):
        for lo in np.arange(1.2, 3.7, 0.05):
            b = on & (S[:, 1] >= lo) & (S[:, 1] < lo + 0.05) & (S[:, ax] * sgn > (0.66 if ax == 0 else -0.5))
            if b.sum() > 4: S[b, ax] = np.percentile(S[b, ax] * sgn, 96) * sgn
    zs = S[:, 2]; gz = np.concatenate([g((np.abs(N[:, 0]) > 0.6) & (mid0[:, 1] > y)) for y in (-0.2, 0.2)]); rows = [(q[:, 1].min() - 0.05, q[:, 1].max() + 0.05) for q in side]; band = np.any([(S[:, 1] > a) & (S[:, 1] < b) for a, b in rows], 0); long = (zs > gz[:, 2].min() - 0.03) & (zs < gz[:, 2].max() + 0.03)
    for s in (-1, 1): fill(0, s, band & long)
    fx = np.abs(np.concatenate([f[3] for f in front])[:, 0]); fill(2, 1, band & (np.abs(S[:, 0]) < fx.max() + 0.02)); cut = -3.1; S[:, 2] -= more * smooth(0, 1, np.clip((cut + 0.55 - S[:, 2]) / 1.1, 0, 1)); parts.append(shell(S, F, BRED, 720))
    for s in (-1, 1):
        for q in side:
            c = q.mean(0); w = [np.ptp(q[:, k]) / 2 for k in range(3)]; c[1] = (q[:, 1].max() + q[:, 1].min()) / 2; b = (S[:, 0] * s > 0.6) & (np.abs(S[:, 1] - c[1]) < w[1]); x = np.percentile(S[b, 0] * s, 99)
            for zz in np.linspace(first, last - more, 8): parts.append(rounded(np.array([x * s, c[1], zz]), np.array([0, 0, -1.0 * s]), np.array([0, 1.0, 0]), w[2], w[1], TGLASS, 0.03))
    for y0, y1 in ((-0.2, 0.13), (0.2, 0.55)):
        q = np.concatenate([f[3] * np.array([f[0], 1, 1]) for f in front if f[1] == y0]); a, b = np.percentile(q[:, 0], [1, 99]); c, d = np.percentile(q[:, 1], [1, 99]); f = (np.abs(S[:, 0]) < b) & (S[:, 2] > -0.5); edge = [np.percentile(S[f & (np.abs(S[:, 1] - y) < 0.12), 2], 99) for y in (c, d)]; up = unit(np.array([0, d - c, edge[1] - edge[0]]))
        for s in (-1, 1): parts.append(rounded(np.array([s * (a + b) / 2, (c + d) / 2, sum(edge) / 2]), np.array([1.0, 0, 0]), up, (b - a) / 2, (d - c) / 2, TGLASS, 0.012))
    for w, r, h in wheels: c = (w + np.array([0, 0.596, -0.952])) * K; s = 1 if w[0] > 0 else -1; parts.append(wheel((s * 0.80, c[1], c[2] - (more if c[2] < cut else 0)), r * ky, 0.15, s))
    for s in (-1, 1): parts.append(turned([(-0.12, 0.265), (0.0, 0.265)], 14, 'z', (s * 0.62, 0.92, 0.0), TTIRE)); parts.append(turned([(-0.05, 0.225), (0.03, 0.215)], 14, 'z', (s * 0.62, 0.92, 0.0), TLAMP))
    parts.append(block(-0.33, 0.33, 0.66, 1.16, -0.16, 0.02, TGLASS)); [parts.append(block(-0.27, 0.27, y, y + 0.045, -0.1, 0.035, TBUMP)) for y in (0.74, 0.85, 0.96, 1.07)]; parts.append(block(-0.72, 0.72, 0.28, 0.5, -9.1, -0.4, TTIRE)); return finish(parts), None



# ---------------------------------------------------------------- THE DRONE (R9, the owner's model): its body + its arms only. Its rings, blades + hubs are thin: simplified they tear, so they are made in code
# (js/games/alienrun/drone.js), and the white lip with them. One color: the light does the rest. Its nose looks along +z, as the code's
def drone():
    j, bn = LO.read_glb(art_src.need(os.path.join(SRC, 'drone.glb'))); pr = j['meshes'][0]['primitives'][0]; P = LO.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); uv = LO.acc(j, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64); F = LO.acc(j, bn, pr['indices'])[:, 0].astype(np.int64).reshape(-1, 3)
    tex = np.asarray(LO.image_of(j, bn, 0), float)[:, :, :3] / 255; H, W = tex.shape[:2]; q = uv[F].mean(1); c = tex[np.clip((q[:, 1] * H).astype(int), 0, H - 1), np.clip((q[:, 0] * W).astype(int), 0, W - 1)]; mid = P[F].mean(1)
    pink = ((c[:, 0] - c[:, 1] > 0.2) | (np.hypot(mid[:, 0] / 0.2, mid[:, 2] / 0.62) < 1)).astype(np.int64); pink = vote(pink, F, P, 4, 2); G = F[pink == 1]; k = pieces(P, G); G = G[k == np.bincount(k).argmax()]   # (the lens + what the nose hides stay: the body is closed there)
    wide = 1 + 0.55 * (1 - smooth(0.10, 0.34, np.abs(P[:, 0]))); S = np.stack([P[:, 0] * 0.84 * wide, P[:, 1] * 1.05 + 0.03, P[:, 2] * 1.16 - 0.03], 1)   # (the body wider, the arms out to the hubs)
    V, C = shell(S, G, hexc(0xFF5CAB), 900); return solid(LO.weld(creased(plain(V, np.arange(len(V)).reshape(-1, 3), C), 50))), None


def props():
    g = LO.GlbOut(); L = []
    for name, make in (('ufo', ufo), ('astronaut', astronaut), ('buggy', finish_buggy), ('cow', cow), ('cropduster', cropduster), ('combine', combine), ('meteor', meteor), ('taxi', taxi), ('bus', bus), ('drone', drone)): m, part = make(); L.append(add_mesh(g, name, m, part)); print(f"  {name}: {len(m['F'])} triangles, {m['P'].min(0).round(2)} … {m['P'].max(0).round(2)}")
    write(os.path.join(OUT, 'models', 'props.glb'), g, L, {'v': 2, 'cracks': [[a[0], a[1], b[0], b[1], a[2], b[2]] for k in CRACKS for a, b in zip(k, k[1:])]})


def moon():
    """THE MOON OVER THE FARM (R6): NASA's CGI Moon Kit, its near side as it is seen from far away. moon.webp, 1280 x 640: left = how bright its ground is, right = how the light from the upper right falls on its
    relief. Spread so that the view's steps lie at the same places always (farm.js#skyF); what is smaller than 5 points of the screen is smoothed away."""
    def blur(a, sd):
        n = int(4 * sd + 0.5); k = np.exp(-0.5 * (np.arange(-n, n + 1) / sd) ** 2); k /= k.sum()
        for ax in (0, 1): q = np.pad(a, [(n, n) if i == ax else (0, 0) for i in (0, 1)], mode='edge'); a = sum(w * np.take(q, np.arange(i, i + a.shape[ax]), ax) for i, w in enumerate(k))
        return a
    def look(a):   # (a map read between its points, round the back without a seam)
        v, u = (0.5 - lat / math.pi) * a.shape[0] - 0.5, (0.5 + lon / (2 * math.pi)) * a.shape[1] - 0.5; i, j = np.floor(v).astype(int), np.floor(u).astype(int); f, g = v - i, u - j; at = lambda q, w: a[np.clip(q, 0, a.shape[0] - 1), w % a.shape[1]]
        return (at(i, j) * (1 - g) + at(i, j + 1) * g) * (1 - f) + (at(i + 1, j) * (1 - g) + at(i + 1, j + 1) * g) * f
    N = 640; c = np.asarray(Image.open(art_src.need(os.path.join(SRC, 'lroc_color_2k.jpg'))).convert('L'), float) / 255; z = np.asarray(Image.open(art_src.need(os.path.join(SRC, 'ldem_4_uint.tif'))), float) * 0.5 / 1737400   # (half meters → shares of the moon's radius)
    y, x = np.mgrid[0:N, 0:N]; X, Y = (x + 0.5) / N * 2 - 1, 1 - (y + 0.5) / N * 2; r = np.hypot(X, Y); q = np.minimum(1, 0.995 / np.maximum(r, 1e-6)); X, Y = X * q, Y * q; Z = np.sqrt(np.maximum(0, 1 - X * X - Y * Y)); lon, lat = np.arctan2(X, Z), np.arcsin(Y)   # (beyond the edge: the edge again)
    inside = r < 0.97; a = blur(look(c), 9.0); lo, hi = np.percentile(a[inside], [2, 98]); a = np.clip((a - lo) / (hi - lo), 0, 1)
    h = blur(look(z), 8.5); gy, gx = np.gradient(h); s = blur(gx * 0.72 - gy * 0.69, 8.0); s = np.clip(0.5 - s / (np.percentile(np.abs(s[r < 0.9]), 97) * 2), 0, 1); s = 0.5 + (s - 0.5) * smooth(1.0, 0.93, r)
    p = os.path.join(OUT, 'moon.webp'); Image.fromarray(np.round(np.concatenate([a, s], 1) * 255).astype(np.uint8)).convert('RGB').save(p, 'WEBP', quality=82, method=6); print(f'moon.webp: {os.path.getsize(p) / 1024:.0f} KB')


def earth():
    for src, out, q, mode in (('earth-day-4096.jpg', 'day', 72, 'RGB'), ('earth-clouds-4096.jpg', 'clouds', 58, 'L')):
        im = Image.open(art_src.need(os.path.join(SRC, src))).convert(mode).resize((2048, 1024), Image.LANCZOS).convert('RGB'); p = os.path.join(OUT, 'earth', out + '.webp'); im.save(p, 'WEBP', quality=q, method=6); print(f'earth/{out}.webp: {os.path.getsize(p) / 1024:.0f} KB')


if __name__ == '__main__':
    if 'list' in OPT: buggy(); sys.exit()
    if not ONLY or 'earth' in ONLY: earth()
    if not ONLY or 'moon' in ONLY: moon()
    if not ONLY or 'alien' in ONLY: alien()
    if not ONLY or 'props' in ONLY: props()
