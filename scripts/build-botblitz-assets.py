#!/usr/bin/env python3
"""BOT BLITZ — THE PACKER: the owner's delivered model + skies → small game files. Modelled on scripts/build-lightsout-assets.py
(quantized, uint16 indices, WebP inside the GLB). The originals are only READ.

    python -P -E scripts/build-botblitz-assets.py [--out=<folder>] [--only=hero-bot,night,day]

  models\\hero-bot.glb   → models/hero-bot.glb   Meshy: the four parts kept apart (body · emissive_eye · emissive_band · emissive_antenna),
                                                every delivered triangle, ONE 512 albedo + ONE 256 glow; the normal + ORM maps dropped
  sky\\night-space.png   → sky/night.webp        4096 × 2048 → 2048 × 1024 (equirectangular, 2:1)
  sky\\day-mars.png      → sky/day.webp          the same

THE PARTS ARE CUT ROUGHLY (as delivered): the lower half of the antenna's ball + the rims of the band belong to `body`, two slices of the
band belong to `emissive_eye`. So the GLOW is a MAP, not a part: it follows what is PALE in the delivered albedo (the only pale things on
the bot are the eye, the band and the ball), wherever the triangle lives — ONE material on all four parts lights whole shapes.
THE BALL: the delivery baked a dark crescent across it (a seam of its picture; the concept sheet's ball is one plain cyan) → painted cyan.
THE CHARTS: both pictures are averaged from COVERED texels only and filled outwards, so no chart's rim picks up its neighbour.
No denoise: the delivered albedo is flat (the light spots in the delivery's render are its lamps', not the picture's).

DETERMINISTIC: re-running gives byte-identical files (manifest.json: bytes + sha256).
"""
import sys, os, io, json, struct, math, hashlib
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
SKIES = {'night': ('night-space.png', 95), 'day': ('day-mars.png', 95)}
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
    """every mesh node → name, P, N, UV, F in the model's space (a node's own scale / offset applied)"""
    out = []
    for n in j['nodes']:
        if 'mesh' not in n: continue
        assert 'rotation' not in n and 'matrix' not in n, 'a turned node: not in this file'
        prims = j['meshes'][n['mesh']]['primitives']; assert len(prims) == 1
        at = prims[0]['attributes']
        P = acc(j, bn, at['POSITION']).astype(np.float64) * np.array(n.get('scale', [1, 1, 1])) + np.array(n.get('translation', [0, 0, 0]))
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
    """the UV triangles on an S × S grid → (covered?, the height y at a texel)"""
    have = np.zeros((S, S), bool); Y = np.zeros((S, S), np.float64)
    for M in parts:
        T = M['UV'][M['F']] * S - 0.5; H = M['P'][M['F']][:, :, 1]
        for t, h in zip(T, H):
            (x0, y0), (x1, y1), (x2, y2) = t; det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if abs(det) < 1e-9: continue
            xa, xb = max(0, math.ceil(t[:, 0].min())), min(S - 1, math.floor(t[:, 0].max())); ya, yb = max(0, math.ceil(t[:, 1].min())), min(S - 1, math.floor(t[:, 1].max()))
            if xa > xb or ya > yb: continue
            X, Z = np.meshgrid(np.arange(xa, xb + 1) - x0, np.arange(ya, yb + 1) - y0)
            u = (X * (y2 - y0) - (x2 - x0) * Z) / det; v = ((x1 - x0) * Z - X * (y1 - y0)) / det
            m = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6); s = np.s_[ya:yb + 1, xa:xb + 1]
            have[s] |= m; Y[s][m] = (h[0] * (1 - u - v) + h[1] * u + h[2] * v)[m]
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


def pictures(parts, alb):
    S = alb.shape[0]; have, Y = raster(parts, S); ball = have & (Y > BALL_Y)
    pale = np.clip((alb[:, :, 0] - PALE[0]) / (PALE[1] - PALE[0]), 0, 1)
    cyan = np.median(alb[ball & (pale >= 1)], axis=0)
    A = np.where((ball & (pale < 1))[:, :, None], cyan, alb)
    lit = np.where(ball, 1.0, np.where(have, pale, 0.0))[:, :, None]
    G = lit * np.where(ball[:, :, None], srgb(np.array(GLOW_COL['ball'])), srgb(np.array(GLOW_COL['eye'])))
    # (the glow off the charts = black: only the texel ring a chart's rim is filtered with is filled)
    g = shrink(G, have, GLOW); k = S // GLOW; near = have.reshape(GLOW, k, GLOW, k).any((1, 3)); p = np.pad(near, 1)
    near = np.any([p[a:a + GLOW, b:b + GLOW] for a in (0, 1, 2) for b in (0, 1, 2)], axis=0)
    return pic(shrink(A, have, TEX)), pic(np.where(near[:, :, None], g, 0)), dict(cover=float(have.mean()), painted=int((ball & (pale < 1)).sum()), ball=int(ball.sum()), cyan=[int(x) for x in cyan])


# ---------------------------------------------------------------- the file out
def f4(x): return float(f'{x:.6g}')


def write_glb(path, parts, tex, glow):
    bn = bytearray(); views, accs = [], []
    def view(data, target=None, stride=None):
        while len(bn) % 4: bn.append(0)
        v = {'buffer': 0, 'byteOffset': len(bn), 'byteLength': len(data)}
        if target: v['target'] = target
        if stride: v['byteStride'] = stride
        bn.extend(data); views.append(v); return len(views) - 1
    def accessor(v, ctype, count, typ, **more): accs.append({'bufferView': v, 'componentType': ctype, 'count': count, 'type': typ, **more}); return len(accs) - 1
    s = f4(max(float(np.abs(M['P']).max()) for M in parts) / 32767.0 * (1 + 1e-6))   # ONE scale for the four parts: a shared edge stays shared
    nodes, meshes = [], []
    for i, M in enumerate(parts):
        nv = len(M['P']); assert nv < 65536
        pos = np.zeros((nv, 4), np.int16); pos[:, :3] = np.clip(np.round(M['P'] / s), -32767, 32767)
        nrm = np.zeros((nv, 4), np.int8); nrm[:, :3] = np.round(M['N'] / np.linalg.norm(M['N'], axis=1, keepdims=True) * 127)
        uv = np.clip(np.round(M['UV'] * 65535), 0, 65535).astype(np.uint16)
        at = {'POSITION': accessor(view(pos.tobytes(), 34962, 8), 5122, nv, 'VEC3', min=[int(x) for x in pos[:, :3].min(0)], max=[int(x) for x in pos[:, :3].max(0)]),
              'NORMAL': accessor(view(nrm.tobytes(), 34962, 4), 5120, nv, 'VEC3', normalized=True),
              'TEXCOORD_0': accessor(view(uv.tobytes(), 34962, 4), 5123, nv, 'VEC2', normalized=True)}
        ind = accessor(view(M['F'].astype(np.uint16).tobytes(), 34963), 5123, M['F'].size, 'SCALAR')
        meshes.append({'name': M['name'], 'primitives': [{'attributes': at, 'indices': ind, 'material': 0}]})
        nodes.append({'name': M['name'], 'mesh': i, 'scale': [s] * 3})
    images = [{'name': 'albedo', 'bufferView': view(tex), 'mimeType': 'image/webp'}, {'name': 'glow', 'bufferView': view(glow), 'mimeType': 'image/webp'}]
    j = {'asset': {'version': '2.0', 'generator': 'NEON SPEAKEASY scripts/build-botblitz-assets.py', 'copyright': '3D model generated with Meshy'},
         'extensionsUsed': ['EXT_texture_webp', 'KHR_mesh_quantization'], 'extensionsRequired': ['EXT_texture_webp', 'KHR_mesh_quantization'],
         'scene': 0, 'scenes': [{'name': 'hero-bot', 'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes,
         'materials': [{'name': 'bot', 'doubleSided': True, 'emissiveFactor': [1, 1, 1], 'emissiveTexture': {'index': 1},
                        'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 0.4, 'baseColorTexture': {'index': 0}}}],
         'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
         'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(2)], 'images': images,
         'accessors': accs, 'bufferViews': views}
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


def wrap_ease(im):
    """the left and the right edge brought to their mean AT the wrap, eased out over SEAM px a side"""
    A = np.asarray(im).astype(np.float64); d = (A[:, 0] - A[:, -1]) / 2; f = (1 + np.cos(np.pi * (np.arange(SEAM) + 0.5) / SEAM)) / 2
    A[:, :SEAM] -= d[:, None] * f[None, :, None]; A[:, -SEAM:] += d[:, None] * f[None, ::-1, None]
    return pic(A)


def sky(name, manifest):
    file, q = SKIES[name]; im = Image.open(art_src.need(os.path.join(SRC, 'sky', file))).convert('RGB').resize(SKY, Image.LANCZOS); im = wrap_ease(im)
    os.makedirs(os.path.join(OUT, 'sky'), exist_ok=True); out = os.path.join(OUT, 'sky', name + '.webp')
    with open(out, 'wb') as f: f.write(webp(im, q))
    manifest[f'sky/{name}.webp'] = entry(out, width=SKY[0], height=SKY[1])
    print(f'sky/{name}.webp: {file} → {SKY[0]} × {SKY[1]} → {os.path.getsize(out) / 1024:.0f} KB')


CREDITS_MD = """# BOT BLITZ — the packed files' credits (written by scripts/build-botblitz-assets.py)

- `models/hero-bot.glb` — **3D model generated with Meshy** (Ben's Pro plan), from the game's own concept art. Quantized, its pictures re-packed, its glow map ours.
- `sky/night.webp` · `sky/day.webp` — the two skies: original art made with Grok for this game (owned).
"""


def main():
    os.makedirs(OUT, exist_ok=True); man = os.path.join(OUT, 'manifest.json')
    manifest = json.load(open(man, encoding='utf-8')) if os.path.exists(man) and ONLY else {}
    if not ONLY or 'hero-bot' in ONLY: hero_bot(manifest)
    for name in SKIES:
        if not ONLY or name in ONLY: sky(name, manifest)
    with open(os.path.join(OUT, 'CREDITS.md'), 'w', newline='\n', encoding='utf-8') as f: f.write(CREDITS_MD)
    with open(man, 'w', newline='\n', encoding='utf-8') as f: json.dump({k: manifest[k] for k in sorted(manifest)}, f, indent=1); f.write('\n')


if __name__ == '__main__':
    main()
