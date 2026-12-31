#!/usr/bin/env python3
"""BOT BLITZ — THE PACKER: the owner's delivered model + skies → small game files. Modelled on scripts/build-lightsout-assets.py
(quantized, uint16 indices, WebP inside the GLB). The originals are only READ.

    python -P -E scripts/build-botblitz-assets.py [--out=<folder>] [--only=hero-bot,ufo,brute,mothership,megabot,boss,giant,night,day]

  models\\hero-bot.glb   → models/hero-bot.glb   Meshy: the four parts kept apart (body · emissive_eye · emissive_band · emissive_antenna),
                                                every delivered triangle, ONE 512 albedo + ONE 256 glow; the normal + ORM maps dropped
  models\\villain-ufo.glb → models/ufo.glb       P3D: THE UFO, five parts on their pivots + the tank's glass as a part of its own (it is drawn see-through); flat colours, the green lit
  models\\brute.glb      → models/brute.glb     P3D: THE BRUTE, eight parts on their pivots, + brute-door.glb as the ninth (P3E: its picture shrunk into his, a thick dark rim painted on, the stripe lit); flat colours, his eyes white + lit (a white spot is painted into his picture for them)
  models\\mothership-v2.glb → models/mothership.glb   as delivered (P3's)
  models\\megabot.glb    → models/megabot.glb    P2B: his seven parts apart, each on its own pivot (the node's offset), the lamps' cuts joined to their part; the cannon's BACK end dark
  models\\boss.glb       → models/boss.glb       P3F: THE BOSS, four parts (the lamps joined to theirs), pivots at the claws' shoulders; REPAINTED: charcoal, crimson claws, a white-hot core
  models\\stomper-v2.glb → models/giant.glb    P4L: THE GIANT, ten parts (body · thigh, shin, foot of three legs), every bone hanging straight down from its own pivot (giantview.js sets his feet down where it wants them); NO picture: a face keeps only which of five tones it is
  sky\\night-space.png   → sky/night.webp        4096 × 2048 → 2048 × 1024 (equirectangular, 2:1)
  sky\\day-mars.png      → sky/day.webp          the same
  sky\\zone3-city.png, zone4-blackhole.png, overtime-warp.png → sky/city, blackhole, warp.webp   the same; the warp's bright middle a little darker (DIM)
  sky\\zone-frozen-v2.png, zone-storm-v2.png → sky/frozen, storm.webp   the same (P3E; the storm's new painting: P4C)
  sky\\bolt-1.png, bolt-2.png, bolt-3.png → sky/bolts.webp   P4C: STORM WORLD's three bolts side by side, only their light (gray), small: the main stem drawn again at 3 px of the phone, bolt-2's finest twigs left out

THE PARTS ARE CUT ROUGHLY (as delivered): the lower half of the antenna's ball + the rims of the band belong to `body`, two slices of the
band belong to `emissive_eye`. So the GLOW is a MAP, not a part: it follows what is PALE in the delivered albedo (the only pale things on
the bot are the eye, the band and the ball), wherever the triangle lives — ONE material on all four parts lights whole shapes.
THE BALL: the delivery baked a dark crescent across it (a seam of its picture; the concept sheet's ball is one plain cyan) → painted cyan.
THE CHARTS: both pictures are averaged from COVERED texels only and filled outwards, so no chart's rim picks up its neighbour.
No denoise: the delivered albedo is flat (the light spots in the delivery's render are its lamps', not the picture's).

DETERMINISTIC: re-running gives byte-identical files (manifest.json: bytes + sha256).
"""
import sys, os, io, json, struct, math, hashlib, heapq
import numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = _ilu.module_from_spec(_s); _s.loader.exec_module(art_src)
SRC = art_src.need(ARGS[0]) if ARGS else art_src.source_dir('botblitz', r'C:\Users\benja\Downloads\grok\rollout')
OUT = os.path.abspath(OPT['out']) if 'out' in OPT else os.path.join(ROOT, 'assets', 'botblitz')
ONLY = OPT['only'].split(',') if 'only' in OPT else None

PARTS = ['body', 'emissive_eye', 'emissive_band', 'emissive_antenna']
TEX, TEX_Q = 512, 88        # the albedo's size + WebP quality
GLOW, GLOW_Q = 256, 90      # the glow map's
GLOW_COL = {'eye': (0.65, 0.98, 1.0), 'ball': (0.55, 0.95, 1.0)}   # (linear — the delivery's own emissive factors: eye, band + antenna)
PALE = (70, 130)            # the albedo's red: the blues sit under 45, the white + the cyan over 130
BALL_Y = 1.074              # the antenna's ball starts here (the stem's top)
SKIES = {'night': ('night-space.png', 95), 'day': ('day-mars.png', 95), 'city': ('zone3-city.png', 93), 'blackhole': ('zone4-blackhole.png', 95), 'warp': ('overtime-warp.png', 90), 'frozen': ('zone-frozen-v2.png', 93), 'storm': ('zone-storm-v2.png', 93)}
DIM = {'warp': (0.5, 0.52, 0.42)}     # (P3A, the owner: the warp's bright middle a little darker — where across, where down, how much; the far gates stand in front of it)
CALM = {'frozen': (0.24, 0.92, 0.555, 0.86)}   # (P3E: the soft dark smudges on the ice beside the road, painted for a wide picture: magnified there they read as dirt — left, right, top, bottom)
SKY = (2048, 1024)
SEAM = 24                   # px a side the wrap's mismatch is eased out over (the day's mountain meets itself a little off)

N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
DT = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5125: np.uint32, 5122: np.int16, 5120: np.int8}


def read_glb(path):
    b = open(path, 'rb').read(); off, ch = 12, []
    while off < len(b):
        l, _ = struct.unpack_from('<I4s', b, off); ch.append(b[off + 8: off + 8 + l]); off += 8 + l
    return json.loads(ch[0]), ch[1]


def acc(j, bn, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; n = N[a['type']]; dt = np.dtype(DT[a['componentType']])
    st = bv.get('byteStride', dt.itemsize * n); o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    raw = np.frombuffer(bn, dtype=np.uint8, count=st * (a['count'] - 1) + dt.itemsize * n, offset=o)
    out = np.lib.stride_tricks.as_strided(raw, shape=(a['count'], dt.itemsize * n), strides=(st, 1)).copy().view(dt).reshape(a['count'], n)
    if a.get('normalized'): out = out.astype(np.float64) / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']]
    return out


def load_parts(j, bn):
    """every mesh node → name, P, N, UV, F in the model's space (a node's own scale / offset applied, its parent's offset too)"""
    out, up = [], {c: p.get('translation', [0, 0, 0]) for p in j['nodes'] for c in p.get('children', [])}
    for i, n in enumerate(j['nodes']):
        if 'mesh' in n: assert i not in up or 'scale' not in n
    for i, n in enumerate(j['nodes']):
        if 'mesh' not in n: continue
        assert 'rotation' not in n and 'matrix' not in n, 'a turned node: not in this file'
        prims = j['meshes'][n['mesh']]['primitives']; assert len(prims) == 1
        at = prims[0]['attributes']
        P = acc(j, bn, at['POSITION']).astype(np.float64) * np.array(n.get('scale', [1, 1, 1])) + np.array(n.get('translation', [0, 0, 0])) + np.array(up.get(i, [0, 0, 0]))
        out.append(dict(name=n['name'], P=P, N=acc(j, bn, at['NORMAL']).astype(np.float64), UV=acc(j, bn, at['TEXCOORD_0']).astype(np.float64),
                        F=acc(j, bn, prims[0]['indices'])[:, 0].astype(np.int64).reshape(-1, 3)))
    return out


def order_mesh(M):
    """vertices renumbered by first use in the face list (stable — the same input, the same file)"""
    _, first = np.unique(M['F'].reshape(-1), return_index=True)
    order = M['F'].reshape(-1)[np.sort(first)]
    remap = np.full(len(M['P']), -1, np.int64); remap[order] = np.arange(len(order))
    return dict(name=M['name'], P=M['P'][order], N=M['N'][order], UV=M['UV'][order], F=remap[M['F']])


# ---------------------------------------------------------------- the two pictures
def raster(parts, S):
    """the UV triangles on an S × S grid → (covered?, the place x y z at a texel)"""
    have = np.zeros((S, S), bool); Y = np.zeros((S, S, 3), np.float64)
    for M in parts:
        T = M['UV'][M['F']] * S - 0.5; H = M['P'][M['F']]
        for t, h in zip(T, H):
            (x0, y0), (x1, y1), (x2, y2) = t; det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if abs(det) < 1e-9: continue
            xa, xb = max(0, math.ceil(t[:, 0].min())), min(S - 1, math.floor(t[:, 0].max())); ya, yb = max(0, math.ceil(t[:, 1].min())), min(S - 1, math.floor(t[:, 1].max()))
            if xa > xb or ya > yb: continue
            X, Z = np.meshgrid(np.arange(xa, xb + 1) - x0, np.arange(ya, yb + 1) - y0)
            u = (X * (y2 - y0) - (x2 - x0) * Z) / det; v = ((x1 - x0) * Z - X * (y1 - y0)) / det
            m = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6); s = np.s_[ya:yb + 1, xa:xb + 1]
            have[s] |= m; u, v = u[m][:, None], v[m][:, None]; Y[s][m] = h[0] * (1 - u - v) + h[1] * u + h[2] * v
    return have, Y


def fill(A, have):
    """what no chart covers: the nearest cover averaged outwards, coarse to fine (lightsout's)"""
    if A.shape[0] % 2 or A.shape[0] <= 2: return np.where(have[:, :, None], A, A[have].mean(0) if have.any() else 0)
    w = have.astype(np.float64)[:, :, None]; h2, w2 = A.shape[0] // 2, A.shape[1] // 2
    q = lambda X: X.reshape(h2, 2, w2, 2, -1).sum((1, 3))
    sw = q(w); low = fill(np.where(sw > 0, q(A * w) / np.maximum(sw, 1e-9), 0), sw[:, :, 0] > 0)
    up = np.pad(low.repeat(2, 0).repeat(2, 1), ((1, 1), (1, 1), (0, 0)), 'edge'); up = sum(up[a:a + 2 * h2, b:b + 2 * w2] for a in (0, 1, 2) for b in (0, 1, 2)) / 9.0
    return np.where(have[:, :, None], A, up)


def shrink(A, have, S):
    """the covered texels' mean a cell, then filled outwards"""
    k = A.shape[0] // S; w = have.astype(np.float64)[:, :, None]
    q = lambda X: X.reshape(S, k, S, k, -1).sum((1, 3))
    sw = q(w); return fill(np.where(sw > 0, q(A * w) / np.maximum(sw, 1e-9), 0), sw[:, :, 0] > 0)


def srgb(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-9), 1 / 2.4) - 0.055) * 255.0


def pic(A): return Image.fromarray(np.clip(np.round(A), 0, 255).astype(np.uint8))


def webp(img, quality):
    b = io.BytesIO(); img.save(b, 'WEBP', quality=quality, method=6, exact=False); return b.getvalue()


def glow_map(G, have, gain=1):
    """the glow's picture (off the charts = black: only the texel ring a chart's rim is filtered with is filled)"""
    S = have.shape[0]; g = shrink(G, have, GLOW); g = g if gain == 1 else g * np.minimum(gain, 250 / np.maximum(g.max(2, keepdims=True), 1)); k = S // GLOW; near = have.reshape(GLOW, k, GLOW, k).any((1, 3)); p = np.pad(near, 1)
    near = np.any([p[a:a + GLOW, b:b + GLOW] for a in (0, 1, 2) for b in (0, 1, 2)], axis=0)
    return pic(np.where(near[:, :, None], g, 0))


def pictures(parts, alb):
    S = alb.shape[0]; have, XYZ = raster(parts, S); ball = have & (XYZ[:, :, 1] > BALL_Y)
    pale = np.clip((alb[:, :, 0] - PALE[0]) / (PALE[1] - PALE[0]), 0, 1)
    cyan = np.median(alb[ball & (pale >= 1)], axis=0)
    A = np.where((ball & (pale < 1))[:, :, None], cyan, alb)
    lit = np.where(ball, 1.0, np.where(have, pale, 0.0))[:, :, None]
    G = lit * np.where(ball[:, :, None], srgb(np.array(GLOW_COL['ball'])), srgb(np.array(GLOW_COL['eye'])))
    return pic(shrink(A, have, TEX)), glow_map(G, have), dict(cover=float(have.mean()), painted=int((ball & (pale < 1)).sum()), ball=int(ball.sum()), cyan=[int(x) for x in cyan])


# ---------------------------------------------------------------- the file out
def f4(x): return float(f'{x:.6g}')


def write_glb(path, parts, tex, glow, name='hero-bot', material='bot', pivots=None):
    bn = bytearray(); views, accs = [], []
    def view(data, target=None, stride=None):
        while len(bn) % 4: bn.append(0)
        v = {'buffer': 0, 'byteOffset': len(bn), 'byteLength': len(data)}
        if target: v['target'] = target
        if stride: v['byteStride'] = stride
        bn.extend(data); views.append(v); return len(views) - 1
    def accessor(v, ctype, count, typ, **more): accs.append({'bufferView': v, 'componentType': ctype, 'count': count, 'type': typ, **more}); return len(accs) - 1
    at0 = [np.array(pivots[M['name']]) if pivots else np.zeros(3) for M in parts]
    s = f4(max(float(np.abs(M['P'] - o).max()) for M, o in zip(parts, at0)) / 32767.0 * (1 + 1e-6))   # ONE scale for the four parts: a shared edge stays shared
    nodes, meshes = [], []
    for i, M in enumerate(parts):
        nv = len(M['P']); assert nv < 65536
        pos = np.zeros((nv, 4), np.int16); pos[:, :3] = np.clip(np.round((M['P'] - at0[i]) / s), -32767, 32767)
        nrm = np.zeros((nv, 4), np.int8); nrm[:, :3] = np.round(M['N'] / np.linalg.norm(M['N'], axis=1, keepdims=True) * 127)
        uv = np.clip(np.round(M['UV'] * 65535), 0, 65535).astype(np.uint16)
        at = {'POSITION': accessor(view(pos.tobytes(), 34962, 8), 5122, nv, 'VEC3', min=[int(x) for x in pos[:, :3].min(0)], max=[int(x) for x in pos[:, :3].max(0)]),
              'NORMAL': accessor(view(nrm.tobytes(), 34962, 4), 5120, nv, 'VEC3', normalized=True),
              'TEXCOORD_0': accessor(view(uv.tobytes(), 34962, 4), 5123, nv, 'VEC2', normalized=True)}
        ind = accessor(view(M['F'].astype(np.uint16).tobytes(), 34963), 5123, M['F'].size, 'SCALAR')
        meshes.append({'name': M['name'], 'primitives': [{'attributes': at, 'indices': ind, 'material': 0}]})
        nodes.append({'name': M['name'], 'mesh': i, 'scale': [s] * 3, **({'translation': [f4(x) for x in at0[i]]} if pivots else {})})
    bare = tex is None; images = [] if bare else [{'name': 'albedo', 'bufferView': view(tex), 'mimeType': 'image/webp'}, {'name': 'glow', 'bufferView': view(glow), 'mimeType': 'image/webp'}]
    j = {'asset': {'version': '2.0', 'generator': 'NEON SPEAKEASY scripts/build-botblitz-assets.py', 'copyright': '3D model generated with Meshy'},
         'extensionsUsed': ['EXT_texture_webp', 'KHR_mesh_quantization'], 'extensionsRequired': ['EXT_texture_webp', 'KHR_mesh_quantization'],
         'scene': 0, 'scenes': [{'name': name, 'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes,
         'materials': [{'name': material, 'doubleSided': True, 'emissiveFactor': [1, 1, 1], 'emissiveTexture': {'index': 1},
                        'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 0.4, 'baseColorTexture': {'index': 0}}}],
         'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
         'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(2)], 'images': images,
         'accessors': accs, 'bufferViews': views}
    if bare: j['materials'] = [{'name': material, 'doubleSided': True}]; [j.pop(k) for k in ('samplers', 'textures')]; j['extensionsUsed'] = j['extensionsRequired'] = ['KHR_mesh_quantization']
    while len(bn) % 4: bn.append(0)
    j['buffers'] = [{'byteLength': len(bn)}]
    js = json.dumps(j, separators=(',', ':'), sort_keys=True).encode(); js += b' ' * (-len(js) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bn))); f.write(struct.pack('<I4s', len(js), b'JSON')); f.write(js)
        f.write(struct.pack('<I4s', len(bn), b'BIN\x00')); f.write(bytes(bn))


def entry(path, **more):
    b = open(path, 'rb').read(); return {'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), **more}


def hero_bot(manifest):
    src = art_src.need(os.path.join(SRC, 'models', 'hero-bot.glb')); j, bn = read_glb(src)
    made = [order_mesh(M) for M in load_parts(j, bn)]; assert [M['name'] for M in made] == PARTS, 'the parts changed'
    im = j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv = j['bufferViews'][im['bufferView']]
    o = bv.get('byteOffset', 0); alb = np.asarray(Image.open(io.BytesIO(bn[o:o + bv['byteLength']])).convert('RGB')).astype(np.float64)
    a, g, info = pictures(made, alb); tex, glow = webp(a, TEX_Q), webp(g, GLOW_Q)
    os.makedirs(os.path.join(OUT, 'models'), exist_ok=True); out = os.path.join(OUT, 'models', 'hero-bot.glb'); write_glb(out, made, tex, glow)
    # THE CHECK: the written file read back, against the source
    j2, b2 = read_glb(out); back = load_parts(j2, b2); err = nerr = uerr = 0.0
    for M, B in zip(made, back):
        assert M['name'] == B['name'] and (M['F'] == B['F']).all()
        err = max(err, float(np.linalg.norm(M['P'] - B['P'], axis=1).max())); uerr = max(uerr, float(np.abs(M['UV'] - B['UV']).max()))
        d = (M['N'] * B['N']).sum(1) / np.linalg.norm(M['N'], axis=1) / np.linalg.norm(B['N'], axis=1); nerr = max(nerr, math.degrees(math.acos(min(1.0, float(d.min())))))
    P = np.vstack([B['P'] for B in back]); lo, hi = P.min(0), P.max(0); eye = back[1]['P'].mean(0)
    assert abs(lo[1]) < 1e-4 and abs(hi[1] - 1.2) < 1e-4, 'the base at 0, 1.2 tall'
    assert eye[2] > 0.3 and abs(eye[0]) < 0.05, 'the eye at +z'
    assert err < 1e-4, f'positions off by {err}'
    manifest['models/hero-bot.glb'] = entry(out, tris=sum(len(B['F']) for B in back), verts=sum(len(B['P']) for B in back), facing='+z', up='+y', min=[f4(x) for x in lo], max=[f4(x) for x in hi],
        parts=[{'name': B['name'], 'tris': len(B['F']), 'verts': len(B['P']), 'min': [f4(x) for x in B['P'].min(0)], 'max': [f4(x) for x in B['P'].max(0)]} for B in back])
    print(f'hero-bot: {os.path.getsize(src) / 1024:.0f} KB → {os.path.getsize(out) / 1024:.1f} KB (albedo {len(tex) / 1024:.1f} · glow {len(glow) / 1024:.1f}) · {info}')
    print(f'  read back: positions off by ≤ {err:.2e} · normals ≤ {nerr:.2f}° · UV ≤ {uerr:.2e} · box {np.round(lo, 4)} … {np.round(hi, 4)} · eye at {np.round(eye, 3)}')


# ---------------------------------------------------------------- P2: the mothership
def join(parts):
    """the parts → one list of vertices (a WEDGE = a part's vertex: a place + a UV) + the place each one sits on"""
    P, UV, F, part, o = [], [], [], [], 0
    for k, M in enumerate(parts):
        P.append(M['P']); UV.append(M['UV']); F.append(M['F'] + o); part.append(np.full(len(M['P']), k)); o += len(M['P'])
    P, UV, F, part = np.vstack(P), np.vstack(UV), np.vstack(F), np.concatenate(part)
    _, a, w = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); w = w.reshape(-1)     # the places
    _, b, m = np.unique(np.column_stack([part, w, np.round(UV, 6)]), axis=0, return_index=True, return_inverse=True); m = m.reshape(-1)   # the wedges
    F = m[F]; W = w[b]; G = W[F]; ok = (G[:, 0] != G[:, 1]) & (G[:, 1] != G[:, 2]) & (G[:, 2] != G[:, 0])
    return P[a], W, UV[b], part[b], F[ok]


def simplify(parts, target):
    """QUADRIC DECIMATION (Garland + Heckbert) down to `target` triangles, in plain Python so it is the same every time. A place only ever slides
    ONTO a neighbour (no new vertices, no new UVs) and only when every wedge of it has a partner there: a UV seam, a part's edge or a hole's rim
    can only shorten along itself. The error is measured in 5 dimensions (the place + its UV at the surface's own scale): a line stays put."""
    P, W, UV, part, F = join(parts); T = P[W[F]]; n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); t = UV[F]
    a3 = np.linalg.norm(n, axis=1).sum(); d1, d2 = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]; a2 = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]).sum()
    X = np.hstack([P[W], UV * math.sqrt(a3 / a2) * UV_K]); Q = np.zeros((len(W), 6, 6)); unit = np.eye(5)
    for f in F:                                         # a triangle's quadric (its plane in 5D), its area the weight, onto its three wedges
        p, q, r = X[f]; e1 = q - p; l1 = math.sqrt(float((e1 * e1).sum()))
        if l1 < 1e-9: continue
        e1 = e1 / l1; h = float((e1 * (r - p)).sum()); e2 = r - p - h * e1; l2 = math.sqrt(float((e2 * e2).sum()))
        if l2 < 1e-9: continue
        e2 = e2 / l2; A = unit - np.outer(e1, e1) - np.outer(e2, e2); b = -(A * p[None, :]).sum(1); K = np.zeros((6, 6)); K[:5, :5] = A; K[:5, 5] = K[5, :5] = b; K[5, 5] = -float((b * p).sum())
        for v in f: Q[v] += K * l1 * l2 / 6
    F = [list(map(int, f)) for f in F]; W = [int(x) for x in W]; alive = [True] * len(F); at = [set() for _ in P]
    for i, f in enumerate(F):
        for v in f: at[W[v]].add(i)
    X1 = np.hstack([X, np.ones((len(X), 1))]); PL = [tuple(map(float, p)) for p in P]
    def normal(a, b, c):
        ux, uy, uz, vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2], c[0] - a[0], c[1] - a[1], c[2] - a[2]
        return uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
    # a hole's rim holds its line: a wall standing on it
    for u in range(len(PL)):
        near = {}
        for i in at[u]:
            for v in F[i]:
                if W[v] != u: near.setdefault(W[v], []).append(i)
        for w, fs in near.items():
            if len(fs) != 1 or w < u: continue
            f = F[fs[0]]; k = normal(*[PL[W[v]] for v in f]); e = np.array(PL[w]) - np.array(PL[u]); m = np.cross(e, np.array(k)); l = math.sqrt(float((m * m).sum()))
            if l < 1e-12: continue
            m = np.concatenate([m / l, [0, 0]]); m = np.append(m, -float((m[:3] * np.array(PL[u])).sum()))
            for v in f:
                if W[v] in (u, w): Q[v] += np.outer(m, m) * float((e * e).sum()) * 2
    def partners(u, v):
        """u's wedges → v's (through the triangles they share), or None: this one may not go"""
        go, fu, both = {}, at[u], [i for i in at[u] if i in at[v]]
        if not both or len(both) > 2: return None
        for i in both:
            a = next(x for x in F[i] if W[x] == u); b = next(x for x in F[i] if W[x] == v)
            if go.setdefault(a, b) != b: return None
        for i in fu:
            if next(x for x in F[i] if W[x] == u) not in go: return None
        nu = {W[x] for i in fu for x in F[i]}; nv = {W[x] for i in at[v] for x in F[i]}
        if len(nu & nv) - 2 != len(both): return None                                                         # (it would pinch the surface)
        if len(both) == 2 and any(sum(1 for i in fu if any(W[x] == w for x in F[i])) == 1 for w in nu if w != u): return None   # (a rim never leaves its rim)
        for i in fu:
            if i in both: continue
            c = [PL[W[x]] for x in F[i]]; g = [PL[v] if W[x] == u else PL[W[x]] for x in F[i]]; n0, n1 = normal(*c), normal(*g)
            l0, l1 = math.sqrt(sum(x * x for x in n0)), math.sqrt(sum(x * x for x in n1))
            if l1 < 1e-9 or (l0 > 1e-9 and sum(x * y for x, y in zip(n0, n1)) < FLIP * l0 * l1): return None
        return go
    def cost(go): return sum(max(0.0, float(X1[b] @ Q[a] @ X1[b])) for a, b in go.items())
    heap, stamp = [], [0] * len(PL)
    def offer(u, v):
        go = partners(u, v)
        if go is not None: heapq.heappush(heap, (cost(go), u, v, stamp[u], stamp[v]))
    for u in range(len(PL)):
        for v in sorted({W[x] for i in at[u] for x in F[i]} - {u}): offer(u, v)
    left = len(F)
    while left > target and heap:
        c, u, v, su, sv = heapq.heappop(heap)
        if stamp[u] != su or stamp[v] != sv: continue
        go = partners(u, v)
        if go is None: continue
        for a, b in go.items(): Q[b] += Q[a]
        for i in list(at[u]):
            if i in at[v]:
                alive[i] = False; left -= 1
                for x in F[i]: at[W[x]].discard(i)
            else: F[i] = [go.get(x, x) for x in F[i]]; at[v].add(i); at[u].discard(i)
        stamp[u] += 1; ring = sorted({W[x] for i in at[v] for x in F[i]}); near = set(ring)
        for w in ring: stamp[w] += 1
        for w in ring:
            for x in sorted({W[y] for i in at[w] for y in F[i]} - {w}):
                offer(w, x)
                if x not in near: offer(x, w)
    F = np.array([f for f, on in zip(F, alive) if on]); P = P[np.array(W)]
    return [dict(name=M['name'], P=P, UV=UV, F=F[part[F[:, 0]] == k]) for k, M in enumerate(parts)]


def soft_normals(parts, reach, angle, dense):
    """NORMALS FOR A CEL SHADE: the delivery's lumps made ragged light steps → a corner takes the mean of the faces within `reach` that turn less than
    `angle` from its own (so every real edge stays an edge); a vertex is split only where its corners still differ. (`dense`: the delivery's own faces — a simplified model is lit like the full one)"""
    def faces(ms): T = np.vstack([M['P'][M['F']] for M in ms]); n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ar = np.linalg.norm(n, axis=1); return T, n / np.maximum(ar, 1e-12)[:, None], ar
    (T, n, own), (D, dn, ar) = faces(parts), faces(dense); mid = D.mean(1); out, cut, o = [], math.cos(math.radians(angle)), 0
    for M in parts:
        F = M['F']; k = len(F); C = np.zeros((k, 3, 3))
        for s in range(0, k, 256):
            e = min(k, s + 256); like = (n[o + s:o + e] @ dn.T) > cut
            for c in range(3):
                d = np.linalg.norm(T[o + s:o + e, c][:, None] - mid[None], axis=2); w = np.maximum(0, 1 - (d / reach) ** 2) * ar[None] * like
                C[s:e, c] = w @ dn + n[o + s:o + e] * own[o + s:o + e, None] * 0.05
        C /= np.maximum(np.linalg.norm(C, axis=2, keepdims=True), 1e-12); o += k
        P, N, UV, G, have = [], [], [], np.zeros_like(F), {}
        for i in range(k):
            for c in range(3):
                v = int(F[i, c])
                for j in have.setdefault(v, []):
                    if float((N[j] / np.linalg.norm(N[j]) * C[i, c]).sum()) > 0.9: N[j] = N[j] + C[i, c]; break
                else: j = len(P); have[v].append(j); P.append(M['P'][v]); UV.append(M['UV'][v]); N.append(C[i, c].copy())
                G[i, c] = j
        N = np.array(N); out.append(dict(name=M['name'], P=np.array(P), N=N / np.linalg.norm(N, axis=1, keepdims=True), UV=np.array(UV), F=G))
    return out


def ramp(x, a, b): return np.clip((x - a) / (b - a), 0, 1)


def lay(*layers):
    """(weight, colour) … → their weighted mean"""
    w = sum(l[0] for l in layers); return sum(l[0][:, :, None] * l[1] for l in layers) / np.maximum(w, 1e-9)[:, :, None]


def tint(c, t): return np.array(c, np.float64)[None, None] * t[:, :, None]


# a paint: (the albedo, covered?, the place) → (the albedo, how lit 0 … 1, the light's colour) — what is lit follows the COLOUR (as the hero's does):
# the delivered parts are cut roughly, the painted lamps are whole


def paint_mothership(A, have, X):
    """kept as delivered; every cyan window + the ring under it lit"""
    r, g, b = A[:, :, 0], A[:, :, 1], A[:, :, 2]; return A, ramp(np.minimum(g, b), 105, 185) * np.where(g > r * 1.35, 1.0, 0.0), np.array([126.0, 244.0, 255.0])


def paint_mega(A, have, X):
    """kept: the team's blue, the dark joints; every pale stripe + lamp white and lit; the lamp at the cannon's BACK end dark (his light goes forward)"""
    lit = ramp(A[:, :, 0], *PALE); back = (X[:, :, 0] < -0.9) & (X[:, :, 1] > 4.05) & (X[:, :, 2] < -0.5); C = np.where((lit > 0.5)[:, :, None], np.array([236.0, 252.0, 255.0]), A)
    dim = back & (A[:, :, 2] > 90); return np.where(dim[:, :, None], np.array([24.0, 40.0, 66.0]), C), np.where(back, 0.0, lit), srgb(np.array(GLOW_COL['eye']))


def paint_boss(A, have, X):
    """P3F, the owner: no purple, no pink. The hull dark charcoal, the claws crimson (#d42338), their veins a hot red-orange, the core white-hot"""
    r, g, b = A[:, :, 0], A[:, :, 1], A[:, :, 2]; l = 0.3 * r + 0.59 * g + 0.11 * b; vein = ramp(r - g, 95, 150) * ramp(r, 150, 205)
    x, z = np.abs(X[:, :, 0]), X[:, :, 2]; claw = ((x > 2.08) | (z > 2.6)).astype(np.float64); core = ((x < 1.18) & (z > 0.6) & (z < 2.5) & (X[:, :, 1] > 1.85) & (vein > 0.3)).astype(np.float64)
    k = np.clip(l / 95.0, 0.35, 1.9); hull = tint([50.0, 52.0, 60.0], k); arm = tint([196.0, 32.0, 50.0], np.clip(0.45 + 0.55 * k, 0.5, 1.25)); C = hull * (1 - claw[:, :, None]) + arm * claw[:, :, None]
    hot = np.array([255.0, 112.0, 52.0]) * (1 - core[:, :, None]) + np.array([255.0, 246.0, 226.0]) * core[:, :, None]; v = np.maximum(vein, core)[:, :, None]
    return C * (1 - v) + hot * v, np.maximum(vein * 0.8, core), np.array([255.0, 92.0, 44.0]) * (1 - core[:, :, None]) + np.array([255.0, 236.0, 205.0]) * core[:, :, None]


UV_K = 0.5                  # how much a sliding picture counts against a moving surface
FLIP = 0.35                 # a face never turns further than this (a cosine) in one step


# gain = what a lamp smaller than a glow texel gets back
P2 = {
    'mothership': dict(src='mothership-v2.glb', parts=['body', 'emissive_rim', 'emissive_ring'], tris=12500, gain=2.2, paint=paint_mothership, soft=None, q=(88, 90)),
    # (`join`: the lamps' own cuts go to the part they sit on — the glow is a map; the parts keep their pivots)
    'megabot': dict(src='megabot.glb', parts=['torso', 'head', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'cannon'], tris=8600, gain=1.2, paint=paint_mega, soft=None, q=(86, 90), join=True),
    # (P3F: THE BOSS — the claws turn + break off at their shoulders; the delivery has every pivot at 0)
    'boss': dict(src='boss.glb', parts=['hull', 'claw_L', 'claw_R', 'core'], tris=9000, gain=1.2, paint=paint_boss, soft=None, q=(86, 90), join=True, at={'hull': [0, 2.4, 0], 'claw_L': [2.1, 2.2, -2.0], 'claw_R': [-2.1, 2.2, -2.0], 'core': [0, 2.95, 1.6]}),
}


def join_lamps(parts, j):
    """emissive_x → into x · the pivots by name"""
    by = {M['name']: M for M in parts}; out = []
    for M in parts:
        if M['name'].startswith('emissive_'): continue
        E = by.get('emissive_' + M['name'])
        if E: M = dict(name=M['name'], P=np.vstack([M['P'], E['P']]), N=np.vstack([M['N'], E['N']]), UV=np.vstack([M['UV'], E['UV']]), F=np.vstack([M['F'], E['F'] + len(M['P'])]))
        out.append(M)
    return out, {n['name']: n.get('translation', [0, 0, 0]) for n in j['nodes'] if not n['name'].startswith('emissive_')}


def model(name, manifest):
    D = P2[name]; src = art_src.need(os.path.join(SRC, 'models', D['src'])); j, bn = read_glb(src); parts = load_parts(j, bn); pivots = None
    if D.get('join'): parts, pivots = join_lamps(parts, j); pivots = D.get('at', pivots)
    assert [M['name'] for M in parts] == D['parts'], 'the parts changed'
    im = j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv = j['bufferViews'][im['bufferView']]
    o = bv.get('byteOffset', 0); alb = np.asarray(Image.open(io.BytesIO(bn[o:o + bv['byteLength']])).convert('RGB')).astype(np.float64)
    have, X = raster(parts, alb.shape[0]); A, lit, col = D['paint'](alb, have, X); lit = np.where(have, lit, 0.0)
    tex = webp(pic(shrink(A, have, TEX)), D['q'][0]); glow = webp(glow_map(lit[:, :, None] * col, have, D['gain']), D['q'][1])
    was = sum(len(M['F']) for M in parts); made = simplify(parts, D['tris']) if was > D['tris'] else parts
    if made is not parts and not D['soft']: made = soft_normals(made, 0.3, 40, parts)
    if D['soft']: made = soft_normals(made, *D['soft'], parts)
    made = [order_mesh(M) for M in made]
    # the base at 0, centred in x / z, its own size (the delivery's box: it is already there — checked, not moved)
    P = np.vstack([M['P'] for M in made]); lo, hi = P.min(0), P.max(0); size = float((hi - lo).max())
    assert abs(lo[1]) < 0.01 * size and (pivots or (abs(lo[0] + hi[0]) < 0.01 * size and abs(lo[2] + hi[2]) < 0.01 * size)), f'{name}: not on its base / centre: {lo} {hi}'
    os.makedirs(os.path.join(OUT, 'models'), exist_ok=True); out = os.path.join(OUT, 'models', name + '.glb'); write_glb(out, made, tex, glow, name, name, pivots)
    j2, b2 = read_glb(out); back = load_parts(j2, b2); err = max(float(np.linalg.norm(M['P'] - B['P'], axis=1).max()) for M, B in zip(made, back))
    assert [B['name'] for B in back] == D['parts'] and all((M['F'] == B['F']).all() for M, B in zip(made, back)) and err < 1e-4 * size, f'{name}: read back off by {err}'
    tris = sum(len(B['F']) for B in back); P = np.vstack([B['P'] for B in back]); lo, hi = P.min(0), P.max(0); kb = os.path.getsize(out) / 1024; assert tris <= D['tris'] and kb <= 300, f'{name}: {tris} tris, {kb:.0f} KB'
    manifest[f'models/{name}.glb'] = entry(out, tris=tris, verts=sum(len(B['P']) for B in back), facing='+z', up='+y', min=[f4(x) for x in lo], max=[f4(x) for x in hi],
        parts=[{'name': B['name'], 'tris': len(B['F']), 'verts': len(B['P']), 'min': [f4(x) for x in B['P'].min(0)], 'max': [f4(x) for x in B['P'].max(0)]} for B in back])
    print(f'{name}: {os.path.getsize(src) / 1024:.0f} KB → {kb:.1f} KB (albedo {len(tex) / 1024:.1f} · glow {len(glow) / 1024:.1f}) · {was} → {tris} tris, {sum(len(B["P"]) for B in back)} verts · box {np.round(lo, 3)} … {np.round(hi, 3)} · off by ≤ {err:.1e}')


# ---------------------------------------------------------------- P3D: the hunters (built from flat colours: a picture of four squares, low + sharp on purpose)
FLAT = {
    'ufo': dict(src='villain-ufo.glb', nodes=['body', 'eye', 'launcher_L', 'launcher_R', 'tank'], glass='mat_tank_glass', parts=['body', 'eye', 'launcher_L', 'launcher_R', 'tank', 'glass']),
    'brute': dict(src='brute.glb', nodes=['body', 'eyes', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'plate_L', 'plate_R'], white='mat_eyes', door='brute-door.glb', parts=['body', 'eyes', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'plate_L', 'plate_R', 'door']),
}
SPOT = 96                   # px of the delivered picture's last corner that the brute's white eyes are painted in

DOOR = (0.3, 0.4)           # where in his picture the door's own is laid (its corner, its size: his four flat colours are read at the middles of the quarters only)
RIM = 0.075                 # how much of the door's picture its dark rim takes: orange and gray are equally bright, the rim tells them apart


def door_part(D, A):
    """THE DOOR (P3E): the ninth part, its pivot its own 0 (the grip) → (the part, his picture with the door's in it, where its stripe is lit)"""
    j, bn = read_glb(art_src.need(os.path.join(SRC, 'models', D['door']))); assert [n['name'] for n in j['nodes']] == ['door'] and len(j['images']) == 1; S = A.shape[0]; im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
    n = round(DOOR[1] * S); at = round(DOOR[0] * S); W = np.asarray(Image.open(io.BytesIO(bn[o:o + bv['byteLength']])).convert('RGB').resize((n, n), Image.LANCZOS)).astype(np.float64); r = round(RIM * n)
    red = (W[:, :, 0] > 150) & (W[:, :, 1] < 90); edge = np.ones((n, n), bool); edge[r:-r, r:-r] = False; W[edge & ~red] = [14.0, 17.0, 24.0]; W[red] = [255.0, 40.0, 34.0]
    A = A.copy(); A[at:at + n, at:at + n] = W; lit = np.zeros((S, S), bool); lit[at:at + n, at:at + n] = red; got = None
    for p in j['meshes'][0]['primitives']:
        a = p['attributes']; UV = acc(j, bn, a['TEXCOORD_0']).astype(np.float64); M = dict(P=acc(j, bn, a['POSITION']).astype(np.float64), N=acc(j, bn, a['NORMAL']).astype(np.float64), UV=DOOR[0] + UV * DOOR[1], F=acc(j, bn, p['indices'])[:, 0].astype(np.int64).reshape(-1, 3))
        got = M if got is None else dict(P=np.vstack([got['P'], M['P']]), N=np.vstack([got['N'], M['N']]), UV=np.vstack([got['UV'], M['UV']]), F=np.vstack([got['F'], M['F'] + len(got['P'])]))
    return order_mesh(dict(name='door', **got)), A, lit


def flat(name, manifest):
    """every delivered triangle, a part = a node (its materials joined: one picture has them all), its pivot the node's own offset; what the delivery lights by MATERIAL is lit by the glow map here"""
    D = FLAT[name]; src = art_src.need(os.path.join(SRC, 'models', D['src'])); j, bn = read_glb(src); assert [n['name'] for n in j['nodes']] == D['nodes'] and len(j['images']) == 1, 'the parts changed'
    im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); A = np.asarray(Image.open(io.BytesIO(bn[o:o + bv['byteLength']])).convert('RGB')).astype(np.float64); S = A.shape[0]
    parts, pivots, spot = [], {}, np.array([(S - SPOT / 2) / S] * 2)
    for n in j['nodes']:
        assert not set(n) & {'rotation', 'matrix', 'scale', 'children'}; at0 = np.array(n.get('translation', [0, 0, 0]), np.float64); got = {}
        for p in j['meshes'][n['mesh']]['primitives']:
            a, mat = p['attributes'], j['materials'][p['material']]['name']; UV = acc(j, bn, a['TEXCOORD_0']).astype(np.float64); to = 'glass' if mat == D.get('glass') else n['name']
            if mat == D.get('white'): UV = np.tile(spot, (len(UV), 1))
            elif D.get('white'): assert not (UV > 1 - SPOT / S).all(1).any(), 'the white spot is in use'
            M = dict(P=acc(j, bn, a['POSITION']).astype(np.float64) + at0, N=acc(j, bn, a['NORMAL']).astype(np.float64), UV=UV, F=acc(j, bn, p['indices'])[:, 0].astype(np.int64).reshape(-1, 3))
            if to in got: G = got[to]; M = dict(P=np.vstack([G['P'], M['P']]), N=np.vstack([G['N'], M['N']]), UV=np.vstack([G['UV'], M['UV']]), F=np.vstack([G['F'], M['F'] + len(G['P'])]))
            got[to] = M
        for k, M in got.items(): parts.append(order_mesh(dict(name=k, **M))); pivots[k] = [float(x) for x in at0]
    more = False
    if D.get('door'): M, A, more = door_part(D, A); parts.append(M); pivots['door'] = [0.0, 0.0, 0.0]
    assert [M['name'] for M in parts] == D['parts']
    if D.get('white'): A = A.copy(); A[S - SPOT:, S - SPOT:] = 255.0
    lit = more | (A.min(2) > 250) if D.get('white') else (A[:, :, 1] > 170) & (A[:, :, 1] > A[:, :, 0] * 1.4); G = np.where(lit[:, :, None], A, 0.0)
    tex = webp(pic(A).resize((TEX, TEX), Image.BOX), 92); glow = webp(pic(G).resize((GLOW, GLOW), Image.BOX), 92)
    os.makedirs(os.path.join(OUT, 'models'), exist_ok=True); out = os.path.join(OUT, 'models', name + '.glb'); write_glb(out, parts, tex, glow, name, name, pivots)
    j2, b2 = read_glb(out); back = load_parts(j2, b2); err = max(float(np.linalg.norm(M['P'] - B['P'], axis=1).max()) for M, B in zip(parts, back)); assert all((M['F'] == B['F']).all() for M, B in zip(parts, back)) and err < 4e-4, f'{name}: read back off by {err}'
    P = np.vstack([B['P'] for B in back]); lo, hi = P.min(0), P.max(0); tris = sum(len(B['F']) for B in back)
    manifest[f'models/{name}.glb'] = entry(out, tris=tris, verts=len(P), facing='+z', up='+y', min=[f4(x) for x in lo], max=[f4(x) for x in hi],
        parts=[{'name': B['name'], 'tris': len(B['F']), 'verts': len(B['P']), 'min': [f4(x) for x in B['P'].min(0)], 'max': [f4(x) for x in B['P'].max(0)]} for B in back])
    print(f'{name}: {os.path.getsize(src) / 1024:.0f} KB → {os.path.getsize(out) / 1024:.1f} KB (albedo {len(tex) / 1024:.1f} · glow {len(glow) / 1024:.1f}) · {tris} tris, {len(P)} verts · box {np.round(lo, 3)} … {np.round(hi, 3)} · off by ≤ {err:.1e}')


# ---------------------------------------------------------------- P4L: THE GIANT (the delivered purple tripod: only its SHAPE is used)
LEGS = {'R': (57.0, 62.0), 'L': (-93.0, -62.0), 'B': (131.0, 180.0)}   # where a leg stands in the delivery → where it stands on him (degrees about his middle, 0 = towards you): two in front, one behind
GIANT = ['body'] + [f'{p}_{l}' for l in 'LRB' for p in ('thigh', 'shin', 'foot')]
TONE = dict(black=0, dark=1, gray=2, red=3, socket=4)                   # a corner's tone is its UV's x: (tone + 0.5) / 8 — giantview.js has the colours
EYE_AT, HIP = 20.6, (0.74, 2.33)                                        # his eye looks that far aside in the delivery · a hip: how far from his middle, how high


def turned(V, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a); return np.column_stack([V[:, 0] * c + V[:, 2] * s, V[:, 1], -V[:, 0] * s + V[:, 2] * c])


def giant(manifest):
    """cut into body + legs by its own loose pieces; each leg turned into the plane x = 0 (outwards = +z), each bone turned until it hangs straight down from its pivot; the pictures thrown away (a face keeps its tone)"""
    src = art_src.need(os.path.join(SRC, 'models', 'stomper-v2.glb')); j, bn = read_glb(src); parts = load_parts(j, bn); assert [M['name'] for M in parts] == ['body', 'emissive_eye', 'emissive_joints'], 'the parts changed'
    im = j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
    A = np.asarray(Image.open(io.BytesIO(bn[o:o + bv['byteLength']])).convert('RGB').resize((1024, 1024), Image.BOX)).astype(np.float64); S = 1024
    P = np.vstack([M['P'] for M in parts]); N = np.vstack([M['N'] for M in parts]); UV = np.vstack([M['UV'] for M in parts]); F, of, o = [], [], 0
    for k, M in enumerate(parts): F.append(M['F'] + o); of.append(np.full(len(M['F']), k)); o += len(M['P'])
    F, of = np.vstack(F), np.concatenate(of)
    # its loose pieces
    _, w = np.unique(np.round(P, 4), axis=0, return_inverse=True); w = w.reshape(-1); up = list(range(int(w.max()) + 1))
    def top(a):
        while up[a] != a: up[a] = up[up[a]]; a = up[a]
        return a
    for t in F[of == 0]:
        a = top(w[t[0]])
        for v in t[1:]: up[top(w[v])] = a; a = top(w[v])
    piece = np.array([top(w[t[0]]) for t in F]); mid = P[F].mean(1); az = np.degrees(np.arctan2(mid[:, 0], mid[:, 2]))
    leg = lambda a: min(LEGS, key=lambda l: abs((a - LEGS[l][0] + 180) % 360 - 180))
    who = np.empty(len(F), object)
    for q in np.unique(piece[of == 0]):
        m = (piece == q) & (of == 0); V = P[F[m]].reshape(-1, 3); lo, hi = V[:, 1].min(), V[:, 1].max(); r = math.hypot(*V[:, [0, 2]].mean(0))
        name = 'body' if m.sum() > 1000 or (lo > 2.0 and r < 0.55) else 'thigh' if lo > 1.2 else 'foot' if hi < 0.7 else 'shin'
        who[m] = name if name == 'body' else [f'{name}_{leg(math.degrees(math.atan2(*V[:, [0, 2]].mean(0))))}'] * int(m.sum())
    who[of == 1] = 'body'; J = of == 2; who[J] = [f"{'foot' if mid[i, 1] < 0.8 else 'shin'}_{leg(az[i])}" for i in np.where(J)[0]]
    # the tones: what was pale purple = a lighter plate, the purple = black, the dark metal between
    uv = np.clip((UV[F].mean(1) * S).astype(int), 0, S - 1); c = np.mean([A[np.clip(uv[:, 1] + dy, 0, S - 1), np.clip(uv[:, 0] + dx, 0, S - 1)] for dx in (-2, 0, 2) for dy in (-2, 0, 2)], axis=0); l = c @ [0.3, 0.5, 0.2]
    tone = np.where(l > 58, TONE['gray'], np.where(c[:, 2] - c[:, 1] < 14, TONE['dark'], TONE['black'])); tone[J] = TONE['red']; tone[of == 1] = TONE['socket']
    made, pivots, bones = [], {}, {}
    def put(name, V, Q, at0, m):
        f = F[m].reshape(-1); key = np.column_stack([f, np.repeat(tone[m], 3)]); _, a, b = np.unique(key, axis=0, return_index=True, return_inverse=True); at = f[a]
        made.append(order_mesh(dict(name=name, P=V[at] + at0, N=Q[at], UV=np.column_stack([(np.repeat(tone[m], 3)[a] + 0.5) / 8, np.full(len(a), 0.5)]), F=b.reshape(-1, 3)))); pivots[name] = [float(x) for x in at0]
    B0 = np.array([0.0, 2.8, 0.0]); put('body', turned(P, -EYE_AT) - B0, turned(N, -EYE_AT), B0, who == 'body')
    for l in 'LRB':
        V, Q = turned(P, -LEGS[l][0]), turned(N, -LEGS[l][0]); lamp = lambda n: V[F[J & (who == f'{n}_{l}')]].reshape(-1, 3).mean(0)
        hip = np.array([0.0, HIP[1], HIP[0]]); knee, ankle = lamp('shin'), lamp('foot'); knee[0] = ankle[0] = 0.0; bones[l] = [f4(np.linalg.norm(knee - hip)), f4(np.linalg.norm(ankle - knee)), f4(ankle[1])]
        for n, a, b in (('thigh', hip, knee), ('shin', knee, ankle), ('foot', ankle, None)):
            W, R = V - a, Q
            if b is not None:
                t = math.atan2((b - a)[2], -(b - a)[1]); c1, s1 = math.cos(t), math.sin(t); T = lambda X: np.column_stack([X[:, 0], X[:, 1] * c1 - X[:, 2] * s1, X[:, 1] * s1 + X[:, 2] * c1]); W, R = T(W), T(R)
            put(f'{n}_{l}', W, R, np.array([0.0, float(a[1]), 0.0]), who == f'{n}_{l}')
    made.sort(key=lambda M: GIANT.index(M['name'])); assert [M['name'] for M in made] == GIANT and sum(len(M['F']) for M in made) == len(F)
    out = os.path.join(OUT, 'models', 'giant.glb'); write_glb(out, made, None, None, 'giant', 'giant', pivots); j2, b2 = read_glb(out); back = load_parts(j2, b2)
    err = max(float(np.linalg.norm(M['P'] - B['P'], axis=1).max()) for M, B in zip(made, back)); kb = os.path.getsize(out) / 1024; assert err < 4e-4 and kb <= 300 and all((M['F'] == B['F']).all() for M, B in zip(made, back)), f'giant: off by {err}, {kb:.0f} KB'
    manifest['models/giant.glb'] = entry(out, tris=len(F), verts=sum(len(B['P']) for B in back), facing='+z', up='+y', bones=bones, parts=[{'name': B['name'], 'tris': len(B['F']), 'verts': len(B['P']), 'min': [f4(x) for x in B['P'].min(0)], 'max': [f4(x) for x in B['P'].max(0)]} for B in back])
    print(f"giant: {os.path.getsize(src) / 1024:.0f} KB → {kb:.1f} KB (no picture) · {len(F)} tris · thigh, shin, ankle's height {bones} · tones {np.bincount(tone.astype(int)).tolist()} · off by ≤ {err:.1e}\n  " + ' · '.join(f"{M['name']} {len(M['F'])}" for M in made))


def dim_middle(im, name):
    if name not in DIM: return im
    x, y, k = DIM[name]; a = np.asarray(im).astype(np.float32); h, w = a.shape[:2]; X, Y = np.meshgrid((np.arange(w) / w - x) * 2, np.arange(h) / h - y)
    return Image.fromarray(np.clip(a * (1 - k * np.exp(-(X * X + Y * Y) / 0.045))[..., None], 0, 255).astype(np.uint8))


def calm_ground(im, name):
    if name not in CALM: return im
    A = np.asarray(im, np.float64); h, w, _ = A.shape; x0, x1, y0, y1 = CALM[name]; x, y = np.arange(w) / w, np.arange(h) / h
    m = (ramp(x, x0 - 0.03, x0) * (1 - ramp(x, x1, x1 + 0.03)))[None, :] * (ramp(y, y0 - 0.012, y0) * (1 - ramp(y, y1, y1 + 0.04)))[:, None]
    line = np.percentile(A, 70, axis=1, keepdims=True); return pic(A + (line - A) * m[:, :, None])


def wrap_ease(im):
    """the left and the right edge brought to their mean AT the wrap, eased out over SEAM px a side"""
    A = np.asarray(im).astype(np.float64); d = (A[:, 0] - A[:, -1]) / 2; f = (1 + np.cos(np.pi * (np.arange(SEAM) + 0.5) / SEAM)) / 2
    A[:, :SEAM] -= d[:, None] * f[None, :, None]; A[:, -SEAM:] += d[:, None] * f[None, ::-1, None]
    return pic(A)


def sky(name, manifest):
    file, q = SKIES[name]; im = Image.open(art_src.need(os.path.join(SRC, 'sky', file))).convert('RGB').resize(SKY, Image.LANCZOS); im = calm_ground(dim_middle(wrap_ease(im), name), name)
    os.makedirs(os.path.join(OUT, 'sky'), exist_ok=True); out = os.path.join(OUT, 'sky', name + '.webp')
    with open(out, 'wb') as f: f.write(webp(im, q))
    manifest[f'sky/{name}.webp'] = entry(out, width=SKY[0], height=SKY[1])
    print(f'sky/{name}.webp: {file} → {SKY[0]} × {SKY[1]} → {os.path.getsize(out) / 1024:.0f} KB')



# (STORM WORLD's lightning, P4C: a cell is one bolt, about 140 px high on a phone's page — so 2.7 of its texels are one px. Stems painted under 1 px turn to mush: the main one is found (the brightest unbroken way down) + drawn again)
BOLTS, CELL, STEM, FINE = ['bolt-1.png', 'bolt-2.png', 'bolt-3.png'], (176, 384), (5.0, 4.2), {'bolt-2.png': 7}


def bolts(manifest):
    from PIL import ImageFilter
    W, H = CELL; out = np.zeros((H, W * len(BOLTS)))
    for n, file in enumerate(BOLTS):
        im = Image.open(art_src.need(os.path.join(SRC, 'sky', file))).convert('L')
        if file in FINE: im = im.filter(ImageFilter.MinFilter(FINE[file])).filter(ImageFilter.MaxFilter(FINE[file]))
        A = np.asarray(im, np.float64) / 255; on = np.where(A.max(1) > 0.35)[0]; A = A[on[0]:on[-1] + 1]; h, w = A.shape
        # the main stem: the brightest way from the top to the lowest tip, at most a step aside a row (in quarter size)
        q = np.asarray(pic(A * 255).resize((w // 4, h // 4), Image.BOX), np.float64) / 255; cost = (1 - q) ** 2 + 0.002; T = cost.copy(); back = np.zeros(q.shape, int)
        for y in range(1, len(q)):
            best = np.stack([np.pad(T[y - 1], (3, 3), constant_values=1e9)[3 + d:3 + d + q.shape[1]] for d in (0, -1, 1, -2, 2)]); k = best.argmin(0); back[y] = np.arange(q.shape[1]) + np.array([0, -1, 1, -2, 2])[k]; T[y] += best.min(0)
        x = int(T[-1].argmin()); way = np.zeros(len(q))
        for y in range(len(q) - 1, -1, -1): way[y] = x; x = back[y][x]
        # into the cell: as high as the cell, its middle in the middle, never squeezed
        s = (H - 6) / h; full = Image.new('L', (int(W / s), h)); mid = (way.min() + way.max()) * 2; full.paste(pic(A * 255), (int(W / s / 2 - mid), 0))
        twig = np.asarray(full.resize((W, H - 6), Image.BOX), np.float64) / 255; twig = np.clip(twig * 1.9, 0, 0.62)
        y = np.arange(H - 6); cx = np.interp(y, (np.arange(len(way)) * 4 + 2) * s, (way * 4 + 2 - mid) * s + W / 2); X = np.arange(W)[None, :] + 0.0; t = (y / (H - 6))[:, None]
        half = STEM[0] + (STEM[1] - STEM[0]) * t; slope = np.sqrt(1 + np.clip(np.gradient(cx), -1.5, 1.5) ** 2)[:, None]; d = np.abs(X - cx[:, None]) / slope
        stem = np.clip(half + 0.7 - d, 0, 1); body = np.maximum(stem, twig); C = np.zeros((H, W)); C[:H - 6] = body
        soft = lambda r: np.asarray(pic(C * 255).filter(ImageFilter.GaussianBlur(r)), np.float64) / 255
        C = np.maximum(C, np.clip(soft(4) * 0.55 + soft(11) * 0.7, 0, 0.42)); X = np.arange(W); C *= (ramp(X, 0, 9) * (1 - ramp(X, W - 10, W - 1)))[None, :]; out[:, n * W:(n + 1) * W] = C
        print(f'  {file}: its stem from {cx[0]:.0f} to {cx[-1]:.0f} of {W}, {2 * STEM[0] / 2.7:.1f} → {2 * STEM[1] / 2.7:.1f} px wide on the phone')
    p = os.path.join(OUT, 'sky', 'bolts.webp'); open(p, 'wb').write(webp(pic(out * 255).convert('RGB'), 88)); manifest['sky/bolts.webp'] = entry(p, width=W * len(BOLTS), height=H); print(f'sky/bolts.webp: {W * len(BOLTS)} × {H} → {os.path.getsize(p) / 1024:.1f} KB')


CREDITS_MD = """# BOT BLITZ — the packed files' credits (written by scripts/build-botblitz-assets.py)

- `models/hero-bot.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Quantized, its pictures re-packed, its glow map ours.
- `models/ufo.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Quantized, its picture re-packed, its glow map ours.
- `models/brute.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Quantized, its picture re-packed, its glow map ours.
- `models/mothership.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Quantized, its pictures re-packed, its glow map ours.
- `models/megabot.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Simplified, quantized, its pictures re-packed, its glow map ours.
- `models/boss.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Repainted, simplified, quantized, its pictures re-packed, its glow map ours.
- `models/giant.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Cut into parts, its pictures left out, coloured by the game.
- `sky/night.webp` · `sky/day.webp` · `sky/city.webp` · `sky/blackhole.webp` · `sky/warp.webp` · `sky/frozen.webp` · `sky/storm.webp` — the seven skies, `sky/bolts.webp` — STORM WORLD's lightning: original art made with Grok for this game (owned).
- `sound/*.mp3` — **the sounds and the announcer: generated with ElevenLabs** (Ben's paid plan: a commercial licence), picked by Ben, built by scripts/build-botblitz-sounds.py. The announcer's voice was designed from a written description: nobody is cloned or imitated.
"""


def main():
    os.makedirs(OUT, exist_ok=True); man = os.path.join(OUT, 'manifest.json')
    manifest = json.load(open(man, encoding='utf-8')) if os.path.exists(man) and ONLY else {}
    if not ONLY or 'hero-bot' in ONLY: hero_bot(manifest)
    for name in P2:
        if not ONLY or name in ONLY: model(name, manifest)
    for name in FLAT:
        if not ONLY or name in ONLY: flat(name, manifest)
    if not ONLY or 'giant' in ONLY: giant(manifest)
    for name in SKIES:
        if not ONLY or name in ONLY: sky(name, manifest)
    if not ONLY or 'bolts' in ONLY: bolts(manifest)
    with open(os.path.join(OUT, 'CREDITS.md'), 'w', newline='\n', encoding='utf-8') as f: f.write(CREDITS_MD)
    with open(man, 'w', newline='\n', encoding='utf-8') as f: json.dump({k: manifest[k] for k in sorted(manifest)}, f, indent=1); f.write('\n')


if __name__ == '__main__':
    main()
