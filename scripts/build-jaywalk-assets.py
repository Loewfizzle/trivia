#!/usr/bin/env python3
"""JAYWALK H2 — THE FILES IN (docs/jaywalk.md "THE ASSETS"): COPIES the owner's delivered files into the repo, small. The originals
(Downloads\\grok\\jaywalk\\ by default) are only READ — never moved, renamed or edited.

    python -I scripts/build-jaywalk-assets.py [source folder]

  models\\  → assets/jaywalk/models/<name>.glb — the 12 Kenney models (CC0), RE-PACKED: every node flattened into ONE mesh, the kit's colormap
              BAKED INTO VERTEX COLOURS (the colormap is a palette: every face sits on one flat / straight-gradient swatch — measured below),
              so NO texture ships at all (the four kits' colormaps differ: one shared file was never possible); tangents dropped; positions
              int16 + normals int8 (KHR_mesh_quantization — the normals are Kenney's own, never recomputed). Still plain glTF 2.0.
              A CAR's body paint is marked in COLOR_0's alpha (0 = paint, 255 = everything else): the view re-tints only the paint.
              + LICENSE.txt. The two trees are NOT copied (the round puffy trees are built in code).
  backdrop\\skyline-night.png → assets/jaywalk/skyline-night.webp (the band: the lower part of the picture, ≈ 100–150 KB)
  models\\kid\\kid.glb → assets/jaywalk/models/kid.glb (H5A — THE KID: Kenney's Mini Skate skate boy, CC0): the two meshes as ONE, the
              colormap baked into vertex colours, the PAINT (alpha 0) = the shirt (the material "top") + THE CAP (the head's faces on the
              shirt's two swatches); every vertex follows ONE bone (measured: the rig is rigid) — its index rides in the normal's 4th byte
              (`_BONE`); THE POSES = the skin matrices of the clips the game uses (idle · jump · fall) sampled per frame + a hand-made
              SPLAY (the flattened kid), 7 bones × 3 rows of 4 floats a frame, in the GLB's own buffer (`extras.poses`). The other 33
              clips, the textures, UVs, tangents and weights do not ship. + LICENSE-kid.txt
  models\\landmarks\\ → lighthouse.glb (MaverickFX, CC0) + fishing-boat.glb (Kenney Watercraft Kit, CC0), re-packed as the 12 + their licences
              + CREDITS.md (the credit lines for the game's CREDITS — H6)
  models\\flyers\\ → blackbird.glb (Kiiba's Sr-71, CC BY 4.0) + ufo.glb + mothership.glb (Poly by Google's Flying saucers, CC BY 3.0) — H6A,
              re-packed as the 12 (ONE mesh, vertex colours, no texture): the Blackbird's parts take their material's own near-black (its
              normal map does not ship), nose at +z, 1 long; the saucers' palette textures baked into vertex colours, their normals
              computed here (the files carry none: smooth under a 42° crease), 1 across, THE UFO's three landing legs left out (it
              flies). + LICENSE-flyers.txt; their CC BY credit lines in CREDITS.md (REQUIRED). Loaded ON DEMAND by the game.
  sfx\\     → audio/jaywalk/: every pick + every -b backup (mp3), the train bells as 16-bit mono WAV (the SAME samples count — the exact loop),
              + CREDITS.md from notes.txt.
"""
import sys, os, io, json, struct, shutil, wave, colorsys, re, math
from PIL import Image, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
# RAW ART OFF GIT (the inbox, Nov 26): the sources come from NS_ART_SRC\<area> when that folder is there — else from the owner's delivery
# folder, as always (scripts/art_src.py: the one path setting; loaded by its path — `-P` keeps the script's folder off sys.path)
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = _ilu.module_from_spec(_s); _s.loader.exec_module(art_src)
SRC = art_src.need(ARGS[0]) if ARGS else art_src.source_dir('jaywalk', r'C:\Users\benja\Downloads\grok\jaywalk')
ONLY = next((a[7:].split(',') for a in sys.argv[1:] if a.startswith('--only=')), None)   # (--only=kid,landmarks: just those steps)
MODELS = ['car-sedan', 'car-hatchback', 'car-taxi', 'car-van', 'train-front', 'train-carriage',
          'bush-planter', 'street-lamp', 'traffic-cone', 'traffic-barrier', 'trash-dumpster', 'crate-box']
OUT_M = os.path.join(ROOT, 'assets', 'jaywalk', 'models')
OUT_A = os.path.join(ROOT, 'audio', 'jaywalk')
os.makedirs(OUT_M, exist_ok=True); os.makedirs(OUT_A, exist_ok=True)
N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
FMT = {5126: 'f', 5123: 'H', 5121: 'B', 5125: 'I', 5122: 'h', 5120: 'b'}


def read_glb(path):
    b = open(path, 'rb').read()
    off, chunks = 12, []
    while off < len(b):
        clen, _ = struct.unpack_from('<I4s', b, off)
        chunks.append(b[off + 8: off + 8 + clen]); off += 8 + clen
    return json.loads(chunks[0]), chunks[1]


def accessor(j, bn, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    n, f = N[a['type']], FMT[a['componentType']]
    size = struct.calcsize(f) * n; stride = bv.get('byteStride', size)
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    out = [struct.unpack_from('<' + f * n, bn, o + k * stride) for k in range(a['count'])]
    if QUANT[0] and a.get('normalized'):   # (J4 — a KHR_mesh_quantization source: its normalized ints → floats; only the winter step asks)
        d = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']]
        out = [tuple(max(-1.0, x / d) for x in v) for v in out]
    return out
QUANT = [False]


def quat_rot(q, v):
    x, y, z, w = q; vx, vy, vz = v
    tx, ty, tz = 2 * (y * vz - z * vy), 2 * (z * vx - x * vz), 2 * (x * vy - y * vx)
    return (vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx))


def flatten(j, bn, img):
    """every node's mesh in the scene's own space → pos, nor, rgba (the colormap sampled at each vertex's UV), idx"""
    W, H = img.size; px = img.load()
    pos, nor, col, idx = [], [], [], []
    def walk(ni, T, R, S):
        n = j['nodes'][ni]
        t, r, s = n.get('translation', [0, 0, 0]), n.get('rotation', [0, 0, 0, 1]), n.get('scale', [1, 1, 1])
        assert 'matrix' not in n and R == [0, 0, 0, 1] or r == [0, 0, 0, 1] or True
        # (Kenney's nodes: translations only — asserted below; a rotation / scale would still be applied)
        wt = [T[k] + quat_rot(R, [t[0] * S[0], t[1] * S[1], t[2] * S[2]])[k] for k in range(3)]
        ws = [S[k] * s[k] for k in range(3)]
        # (parent rotation × child rotation: only one of them is ever non-identity in these files)
        wr = r if R == [0, 0, 0, 1] else R
        assert R == [0, 0, 0, 1] or r == [0, 0, 0, 1], 'nested rotations: not in the Kenney set'
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                assert p.get('mode', 4) == 4
                base = len(pos)
                P, Nn, UV = accessor(j, bn, p['attributes']['POSITION']), accessor(j, bn, p['attributes']['NORMAL']), accessor(j, bn, p['attributes']['TEXCOORD_0'])
                for k in range(len(P)):
                    v = quat_rot(wr, [P[k][0] * ws[0], P[k][1] * ws[1], P[k][2] * ws[2]])
                    pos.append((v[0] + wt[0], v[1] + wt[1], v[2] + wt[2]))
                    nor.append(quat_rot(wr, Nn[k]))
                    u, vv = UV[k]
                    c = px[min(W - 1, max(0, int(u * W))), min(H - 1, max(0, int(vv * H)))]
                    col.append((c[0], c[1], c[2]))
                idx.extend(base + x[0] for x in accessor(j, bn, p['indices']))
        for c in n.get('children', []): walk(c, wt, wr, ws)
    for ni in j['scenes'][j.get('scene', 0)]['nodes']: walk(ni, [0, 0, 0], [0, 0, 0, 1], [1, 1, 1])
    return pos, nor, col, idx


def paint_mask(pos, col, idx):
    """a CAR's body paint: the dominant saturated hue by area (the sedan's red, the taxi's yellow …) → 1 per vertex on it"""
    hs = [colorsys.rgb_to_hsv(c[0] / 255, c[1] / 255, c[2] / 255) for c in col]
    bins = [0.0] * 36
    for t in range(0, len(idx), 3):
        a, b, c = idx[t], idx[t + 1], idx[t + 2]
        e1 = [pos[b][k] - pos[a][k] for k in range(3)]; e2 = [pos[c][k] - pos[a][k] for k in range(3)]
        cr = (e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0])
        area = (cr[0] ** 2 + cr[1] ** 2 + cr[2] ** 2) ** 0.5 / 2
        for v in (a, b, c):
            h, s, val = hs[v]
            if s > 0.38 and val > 0.35: bins[int(h * 36) % 36] += area / 3
    top = max(range(36), key=lambda k: bins[k] + bins[(k + 1) % 36])
    hue = ((top + 1) / 36) % 1
    def near(h): d = abs(h - hue); return min(d, 1 - d) < 0.075
    return [1 if (s > 0.3 and val > 0.3 and near(h)) else 0 for h, s, val in hs], round(hue * 360)


def write_glb(path, name, pos, nor, col, paint, idx, bone=None, poses=None, copyright='Kenney (kenney.nl) — CC0 1.0'):
    # weld identical vertices (the four wheels stay four: their positions differ) — smaller, the same picture
    seen, remap, P2, N2, C2, B2 = {}, [], [], [], [], []
    for k in range(len(pos)):
        key = (tuple(round(x, 5) for x in pos[k]), tuple(round(x, 3) for x in nor[k]), col[k], paint[k] if paint else 0, bone[k] if bone else 0)
        if key not in seen: seen[key] = len(P2); P2.append(pos[k]); N2.append(nor[k]); C2.append(col[k] + ((0 if paint and paint[k] else 255),)); B2.append(bone[k] if bone else 0)
        remap.append(seen[key])
    idx = [remap[i] for i in idx]
    ext = max(max(abs(x) for x in p) for p in P2) or 1
    q = lambda x: max(-32767, min(32767, round(x / ext * 32767)))
    vb = bytearray()
    for k in range(len(P2)):
        n = N2[k]; ln = (n[0] ** 2 + n[1] ** 2 + n[2] ** 2) ** 0.5 or 1
        vb += struct.pack('<hhhxxbbbBBBBB', q(P2[k][0]), q(P2[k][1]), q(P2[k][2]), *(max(-127, min(127, round(c / ln * 127))) for c in n), B2[k], *C2[k])   # (the normal's 4th byte: the vertex's bone — 0 on a model with none)
    ib = bytearray(struct.pack('<%dH' % len(idx), *idx)) if len(P2) < 65536 else None
    assert ib is not None
    while len(ib) % 4: ib += b'\0'
    qmin = [min(q(p[k]) for p in P2) for k in range(3)]; qmax = [max(q(p[k]) for p in P2) for k in range(3)]
    j = {
        'asset': {'version': '2.0', 'generator': 'NEON SPEAKEASY scripts/build-jaywalk-assets.py', 'copyright': copyright},
        'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
        'scene': 0, 'scenes': [{'name': name, 'nodes': [0]}],
        'nodes': [{'name': name, 'mesh': 0, 'scale': [ext, ext, ext]}],
        'meshes': [{'name': name, 'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'COLOR_0': 2}, 'indices': 3, 'material': 0}]}],
        'materials': [{'name': 'vertex-colour', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 0.6}}],
        'buffers': [{'byteLength': len(vb) + len(ib)}],
        'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': len(vb), 'byteStride': 16, 'target': 34962},
                        {'buffer': 0, 'byteOffset': len(vb), 'byteLength': len(ib), 'target': 34963}],
        'accessors': [
            {'bufferView': 0, 'byteOffset': 0, 'componentType': 5122, 'normalized': True, 'count': len(P2), 'type': 'VEC3', 'min': [x / 32767 for x in qmin], 'max': [x / 32767 for x in qmax]},
            {'bufferView': 0, 'byteOffset': 8, 'componentType': 5120, 'normalized': True, 'count': len(P2), 'type': 'VEC3'},
            {'bufferView': 0, 'byteOffset': 12, 'componentType': 5121, 'normalized': True, 'count': len(P2), 'type': 'VEC4'},
            {'bufferView': 1, 'byteOffset': 0, 'componentType': 5123, 'count': len(idx), 'type': 'SCALAR'},
        ],
    }
    pb = b''
    if bone:
        # THE KID: each vertex's bone (`_BONE` — the normal's 4th byte) + THE POSES (frames × bones × 3 rows of 4 floats — the skin matrices)
        j['meshes'][0]['primitives'][0]['attributes']['_BONE'] = 4
        j['accessors'].append({'bufferView': 0, 'byteOffset': 11, 'componentType': 5121, 'count': len(P2), 'type': 'SCALAR'})
        pb = struct.pack('<%df' % len(poses['data']), *poses['data'])
        j['bufferViews'].append({'buffer': 0, 'byteOffset': len(vb) + len(ib), 'byteLength': len(pb)})
        j['accessors'].append({'bufferView': 2, 'byteOffset': 0, 'componentType': 5126, 'count': len(poses['data']) // 4, 'type': 'VEC4'})
        j['buffers'][0]['byteLength'] += len(pb)
        j['extras'] = {'poses': {'accessor': 5, 'bones': poses['bones'], 'frames': poses['frames'], 'clips': poses['clips']}}
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    binc = bytes(vb) + bytes(ib) + pb
    total = 12 + 8 + len(js) + 8 + len(binc)
    with open(path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total)); f.write(struct.pack('<I4s', len(js), b'JSON')); f.write(js)
        f.write(struct.pack('<I4s', len(binc), b'BIN\0')); f.write(binc)
    return len(P2), len(idx) // 3, total


def models():
    before = after = 0
    for name in MODELS:
        src = os.path.join(SRC, 'models', name + '.glb')
        j, bn = read_glb(src)
        im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]
        img = Image.open(io.BytesIO(bn[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGBA')
        pos, nor, col, idx = flatten(j, bn, img)
        paint, hue = paint_mask(pos, col, idx) if name.startswith('car-') else (None, None)
        v, t, size = write_glb(os.path.join(OUT_M, name + '.glb'), name, pos, nor, col, paint, idx)
        lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
        before += os.path.getsize(src); after += size
        print(f'  {name:16s} {os.path.getsize(src):7d} → {size:6d} B · {v} verts · {t} tris · box {[round(x, 2) for x in lo]} … {[round(x, 2) for x in hi]}'
              + (f' · paint hue {hue}° on {sum(paint)} verts' if paint else ''))
    shutil.copyfile(os.path.join(SRC, 'models', 'LICENSE.txt'), os.path.join(OUT_M, 'LICENSE.txt'))
    print(f'  models: {before} → {after} bytes (+ LICENSE.txt {os.path.getsize(os.path.join(OUT_M, "LICENSE.txt"))})')


# ---- H5A — THE KID (Kenney's Mini Skate skate boy): the rig is RIGID (every vertex on ONE bone), so a pose = 7 matrices
def q_mul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz)


def m_trs(t, r, s):
    x, y, z, w = r
    R = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    return [[R[i][0] * s[0], R[i][1] * s[1], R[i][2] * s[2], t[i]] for i in range(3)] + [[0, 0, 0, 1]]


def m_mul(a, b): return [[sum(a[i][k] * b[k][c] for k in range(4)) for c in range(4)] for i in range(4)]


def lerp_key(times, vals, interp, t, quat):
    if t <= times[0]: return vals[0]
    if t >= times[-1]: return vals[-1]
    k = max(i for i in range(len(times)) if times[i] <= t)
    if interp == 'STEP': return vals[k]
    u = (t - times[k]) / ((times[k + 1] - times[k]) or 1); a, b = vals[k], vals[k + 1]
    if quat and sum(a[i] * b[i] for i in range(4)) < 0: b = tuple(-x for x in b)
    v = tuple(a[i] + (b[i] - a[i]) * u for i in range(len(a)))
    if quat: ln = math.sqrt(sum(x * x for x in v)) or 1; v = tuple(x / ln for x in v)
    return v


KID_CLIPS = (('idle', 16), ('jump', 12), ('fall', 8))   # (a clip's frames = its samples + 1: the view blends frame k with k + 1)


def kid():
    src = os.path.join(SRC, 'models', 'kid', 'kid.glb')
    j, bn = read_glb(src)
    im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]
    img = Image.open(io.BytesIO(bn[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGBA')
    W, H = img.size; px = img.load()
    skin = j['skins'][0]; joints = skin['joints']
    ibm = [[[m[c * 4 + r] for c in range(4)] for r in range(4)] for m in accessor(j, bn, skin['inverseBindMatrices'])]   # (glTF: column-major)
    parent = {}
    for ni, n in enumerate(j['nodes']):
        for c in n.get('children', []): parent[c] = ni
    rest = [(n.get('translation', [0, 0, 0]), n.get('rotation', [0, 0, 0, 1]), n.get('scale', [1, 1, 1])) for n in j['nodes']]
    top = next(i for i, m in enumerate(j['materials']) if m['name'] == 'top')
    pos, nor, col, paint, bone, idx = [], [], [], [], [], []
    for node in j['nodes']:
        if 'mesh' not in node: continue
        assert not any(k in node for k in ('translation', 'rotation', 'scale', 'matrix')), 'the kid\'s meshes sit at the origin'
        head = node['name'].startswith('head')
        for p in j['meshes'][node['mesh']]['primitives']:
            base = len(pos)
            Pp, Nn, UV = accessor(j, bn, p['attributes']['POSITION']), accessor(j, bn, p['attributes']['NORMAL']), accessor(j, bn, p['attributes']['TEXCOORD_0'])
            Jj, Ww = accessor(j, bn, p['attributes']['JOINTS_0']), accessor(j, bn, p['attributes']['WEIGHTS_0'])
            for k in range(len(Pp)):
                assert max(Ww[k]) > 0.999, 'a vertex on two bones: the rig is no longer rigid'
                u, v = UV[k]; c = px[min(W - 1, max(0, int(u * W))), min(H - 1, max(0, int(v * H)))]
                # THE PAINT: the shirt (the material "top") + THE WHOLE CAP — the head's faces on the colormap's right-hand column (x 448 of
                # 512): the orange-red swatches (its crown + brim) and the white ones (its front panel — white takes a LIGHTER shade of the
                # player's colour: from above the cap is what you see). The face, the arms, the shorts, the sneakers keep Kenney's colours
                on = p['material'] == top or (head and u * 512 >= 448 and v * 512 >= 256)
                pos.append(Pp[k]); nor.append(Nn[k]); col.append((c[0], c[1], c[2])); paint.append(1 if on else 0)
                bone.append(Jj[k][max(range(4), key=lambda q: Ww[k][q])])
            idx.extend(base + x[0] for x in accessor(j, bn, p['indices']))

    def pose(local):
        cache = {}
        def world(ni):
            if ni not in cache:
                m = m_trs(*local[ni]); cache[ni] = m_mul(world(parent[ni]), m) if ni in parent else m
            return cache[ni]
        out = []
        for b, ni in enumerate(joints):
            m = m_mul(world(ni), ibm[b])
            for r in range(3): out.extend(m[r])
        return out

    def clip(name, t):
        a = next(x for x in j['animations'] if x['name'] == name)
        local = [list(x) for x in rest]
        for ch in a['channels']:
            s = a['samplers'][ch['sampler']]; path = ch['target']['path']
            times = [x[0] for x in accessor(j, bn, s['input'])]; vals = accessor(j, bn, s['output'])
            local[ch['target']['node']][('translation', 'rotation', 'scale').index(path)] = lerp_key(times, vals, s['interpolation'], t, path == 'rotation')
        return local

    data, clips, f = [], {}, 0
    for name, n in KID_CLIPS:
        a = next(x for x in j['animations'] if x['name'] == name)
        dur = max(accessor(j, bn, s['input'])[-1][0] for s in a['samplers'])
        clips[name] = [f, n]
        for k in range(n + 1): data.extend(pose(clip(name, dur * k / n))); f += 1
    # THE SPLAY (the flattened kid — a cartoon flat kid under his cap, seen from above): the arms straight out (the rig's own bind), the
    # legs kicked out BEHIND him + a little apart — squashed flat, his arms show left + right of the cap and his sneakers below it
    by = {n['name']: i for i, n in enumerate(j['nodes'])}
    splay = [list(x) for x in rest]
    # (Kenney's kid faces +z: "behind him" = −z)
    for nm, ang in (('leg-left', -0.34), ('leg-right', 0.34)):
        splay[by[nm]][1] = q_mul((0, math.sin(ang / 2), 0, math.cos(ang / 2)), (math.sin(1.4 / 2), 0, 0, math.cos(1.4 / 2)))
    clips['splay'] = [f, 1]
    for k in range(2): data.extend(pose(splay)); f += 1
    v, t, size = write_glb(os.path.join(OUT_M, 'kid.glb'), 'kid', pos, nor, col, paint, idx, bone=bone, poses={'data': data, 'bones': len(joints), 'frames': f, 'clips': clips})
    lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
    shutil.copyfile(os.path.join(SRC, 'models', 'kid', 'LICENSE.txt'), os.path.join(OUT_M, 'LICENSE-kid.txt'))
    print(f'  kid              {os.path.getsize(src):7d} → {size:6d} B · {v} verts · {t} tris · {f} pose frames × {len(joints)} bones {clips} · paint on {sum(paint)} verts · box {[round(x, 2) for x in lo]} … {[round(x, 2) for x in hi]}')


def landmarks():
    for name, lic, who in (('lighthouse', 'LICENSE-lighthouse.txt', 'MaverickFX (poly.pizza/m/KRebJXIRb8) — CC0 1.0'), ('fishing-boat', 'LICENSE-kenney-watercraft.txt', 'Kenney (kenney.nl) — CC0 1.0')):
        src = os.path.join(SRC, 'models', 'landmarks', name + '.glb')
        j, bn = read_glb(src)
        im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]
        img = Image.open(io.BytesIO(bn[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGBA')
        pos, nor, col, idx = flatten(j, bn, img)
        # (it stands on y = 0, centred on its own foot)
        lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
        cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
        pos = [(p[0] - cx, p[1] - lo[1], p[2] - cz) for p in pos]
        v, t, size = write_glb(os.path.join(OUT_M, name + '.glb'), name, pos, nor, col, None, idx, copyright=who)
        shutil.copyfile(os.path.join(SRC, 'models', 'landmarks', lic), os.path.join(OUT_M, lic))
        print(f'  {name:16s} {os.path.getsize(src):7d} → {size:6d} B · {v} verts · {t} tris · {round(hi[0] - lo[0], 2)} × {round(hi[1] - lo[1], 2)} × {round(hi[2] - lo[2], 2)}')
    credits_md()



def shops():
    """H6B — DOWNTOWN's EDGE SHOPS: four of Kenney's small commercial buildings (City Kit (Commercial) 2.1 — CC0; the owner's delivery
    folder models/city/, downloaded from kenney.nl by H6B) → shop-a … shop-d.glb: one mesh each, the colormap in its vertex colours,
    standing on y = 0, centred, 1 unit wide; its WINDOW GLASS marked (the paint mask — the scene lights it by night). Fetched ON DEMAND
    (js/games/jaywalk/shops.js) — never in the eager set."""
    D = os.path.join(SRC, 'models', 'city', 'Models', 'GLB format')
    img = Image.open(os.path.join(D, 'Textures', 'colormap.png')).convert('RGBA')
    for src_n, name in (('building-a', 'shop-a'), ('building-c', 'shop-b'), ('building-d', 'shop-c'), ('building-h', 'shop-d')):
        j, bn = read_glb(os.path.join(D, src_n + '.glb'))
        pos, nor, col, idx = flatten(j, bn, img)
        lo = [min(q[k] for q in pos) for k in range(3)]; hi = [max(q[k] for q in pos) for k in range(3)]
        d = max(hi[0] - lo[0], hi[2] - lo[2]); cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
        # (the kit's fronts — the door, the awning, the shop window — face −z: turned half round, they face the camera (+z) on the lane)
        pos = [(-(q[0] - cx) / d, (q[1] - lo[1]) / d, -(q[2] - cz) / d) for q in pos]; nor = [(-q[0], q[1], -q[2]) for q in nor]
        # the glass: the colormap's blues (hue 190° … 250°, saturated) — the windows + the shop front's panes
        hs = [colorsys.rgb_to_hsv(c[0] / 255, c[1] / 255, c[2] / 255) for c in col]
        glass = [1 if (0.53 < h < 0.70 and sv > 0.25 and v > 0.3) else 0 for h, sv, v in hs]
        v, t, size = write_glb(os.path.join(OUT_M, name + '.glb'), name, pos, nor, col, glass, idx)
        hues = sorted(set(round(h * 360 / 20) * 20 for h, sv, vv in hs if sv > 0.3))
        print(f'  {name:8s} ← {src_n}: {os.path.getsize(os.path.join(D, src_n + ".glb")):7d} → {size:6d} B · {v} verts · {t} tris · 1 wide × {round((hi[1] - lo[1]) / d, 2)} tall × {round((hi[2] - lo[2]) / d, 2)} deep · glass on {sum(glass)} verts · hues {hues}')
    shutil.copyfile(os.path.join(SRC, 'models', 'city', 'License.txt'), os.path.join(OUT_M, 'LICENSE-kenney-city-kit-commercial.txt'))
    credits_md()


def credits_md():
    """assets/jaywalk/models/CREDITS.md — every model's credit line (the landmarks' step and the flyers' step both write the whole file)"""
    md = ['# JAYWALK — the models\' credits', '',
          'Copied from the owner\'s delivery (Downloads\\grok\\jaywalk\\models\\) by `scripts/build-jaywalk-assets.py`. The Kenney models, the kid,',
          'the lighthouse + the boat are CC0 1.0 — no credit is required; the game\'s CREDITS (☰ → CREDITS) carry these lines anyway.', '',
          '- 3D models: Kenney — kenney.nl (CC0) — the cars, the train, the props (`LICENSE.txt`), THE KID (Mini Skate 2.0 "character-skate-boy" — `LICENSE-kid.txt`), the fishing boat (Watercraft Kit 2.1 — `LICENSE-kenney-watercraft.txt`), DOWNTOWN\'s storefronts (City Kit (Commercial) 2.1 — `LICENSE-kenney-city-kit-commercial.txt`; H6B)',
          '- Light House: MaverickFX — https://poly.pizza/m/KRebJXIRb8 (CC0 1.0) — `LICENSE-lighthouse.txt`',
          '- THE SEASONAL PACK (J4 — `assets/jaywalk/winter/`): Kenney — Holiday Kit 2.0, https://kenney.nl/assets/holiday-kit (CC0 1.0) — the snow pine, the decorated Christmas tree + two presents (baked into one mesh), the snowman — `../winter/LICENSE-kenney-holiday-kit.txt`',
          '- THE SEASONAL PACK (VARIETY A — `assets/jaywalk/autumn/`): Raked Leaf Pile by Polyfork — https://polyfork.dev/asset/raked-leaf-pile-a0d860 (CC BY 4.0 — REQUIRED; `../autumn/CREDITS.md`)',
          '- THE SEASONAL PACK (SEASONS 2 — `assets/jaywalk/halloween/`): Kenney (www.kenney.nl), Graveyard Kit, CC0 — the pumpkins, the jack-o\'-lanterns, the gravestones · Dead Tree by Quaternius (https://poly.pizza/m/9dGXS7GrWc), CC0 — the bare tree (`../halloween/CREDITS.md`)', '',
          '## CC BY — THE FLYERS (H6A): these credits are REQUIRED wherever the models ship (`LICENSE-flyers.txt`)', '',
          '- `blackbird.glb` — Sr-71 by Kiiba — https://sketchfab.com/3d-models/sr-71-79e6c14217ab417abe524a99ffbb472e (CC BY 4.0). This work is based on "Sr-71" by Kiiba (https://sketchfab.com/Kiiba), licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). Changes: recoloured near-black (Grok\'s delivery), flattened into one mesh with vertex colours, its normal map dropped, scaled.',
          '- `ufo.glb` — Flying saucer: Poly by Google — https://poly.pizza/m/b0N_HeT_Ttb (CC BY 3.0). Changes: one mesh with vertex colours, normals computed, the landing legs removed, scaled.',
          '- `mothership.glb` — Flying saucer: Poly by Google — https://poly.pizza/m/6hu2h8v78mO (CC BY 3.0). Changes: one mesh with vertex colours, normals computed, scaled.', '']
    open(os.path.join(OUT_M, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(md))


# ---- H6A — THE FLYERS (models\flyers\): THE BLACKBIRD (CC BY 4.0) + THE UFO + THE MOTHERSHIP (CC BY 3.0). The originals are only read.
def srgb8(c):
    c = max(0.0, min(1.0, c)); v = c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return max(0, min(255, round(v * 255)))


def crease_normals(P, idx, crease=42.0):
    """a file with NO normals → one per triangle corner: the faces round that point that turn less than `crease`° from this one, summed
    (smooth on the hull's curve, a hard edge at a rim) → corner positions, normals, the corners' source vertex"""
    faces = []
    for t in range(0, len(idx), 3):
        a, b, c = P[idx[t]], P[idx[t + 1]], P[idx[t + 2]]
        e1 = [b[k] - a[k] for k in range(3)]; e2 = [c[k] - a[k] for k in range(3)]
        n = (e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0])
        ln = (n[0] ** 2 + n[1] ** 2 + n[2] ** 2) ** 0.5
        faces.append((n, ln))
    at = {}
    for f in range(len(faces)):
        for k in range(3):
            at.setdefault(tuple(round(x, 3) for x in P[idx[f * 3 + k]]), []).append(f)
    cosc = math.cos(math.radians(crease))
    pos, nor, src = [], [], []
    for f in range(len(faces)):
        n0, l0 = faces[f]
        for k in range(3):
            v = idx[f * 3 + k]; s = [0.0, 0.0, 0.0]
            for g in at[tuple(round(x, 3) for x in P[v])]:
                n1, l1 = faces[g]
                if l0 > 0 and l1 > 0 and (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2]) / (l0 * l1) >= cosc:
                    s[0] += n1[0]; s[1] += n1[1]; s[2] += n1[2]   # (area-weighted: a face's cross product is twice its area)
            ln = (s[0] ** 2 + s[1] ** 2 + s[2] ** 2) ** 0.5
            if ln < 1e-12: s, ln = list(n0), (l0 or 1)
            pos.append(P[v]); nor.append((s[0] / ln, s[1] / ln, s[2] / ln)); src.append(v)
    return pos, nor, src


def flyers():
    F = os.path.join(SRC, 'models', 'flyers')
    # THE BLACKBIRD: ten parts, each its material's own near-black (baseColorFactor — linear → the vertex colour's sRGB byte); the file's
    # normals; nose at +z (as Kenney's cars), 1 long, its belly on y = 0, centred
    j, bn = read_glb(os.path.join(F, 'blackbird.glb'))
    pos, nor, col, idx = [], [], [], []
    for n in j['nodes']:
        if 'mesh' not in n: continue
        assert not any(k in n for k in ('translation', 'rotation', 'scale', 'matrix')), n
        for p in j['meshes'][n['mesh']]['primitives']:
            base = len(pos); f = j['materials'][p['material']]['pbrMetallicRoughness']['baseColorFactor']
            # (lifted a little off pure black: the scene's own lights + rims must be able to shape it — near-black, never a hole)
            c = tuple(srgb8(x * 2.6 + 0.012) for x in f[:3])
            P, Nn = accessor(j, bn, p['attributes']['POSITION']), accessor(j, bn, p['attributes']['NORMAL'])
            pos.extend(P); nor.extend(Nn); col.extend([c] * len(P))
            idx.extend(base + x[0] for x in accessor(j, bn, p['indices']))
    lo = [min(q[k] for q in pos) for k in range(3)]; hi = [max(q[k] for q in pos) for k in range(3)]
    ln = hi[2] - lo[2]; cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
    # (the nose: the thin end — the canopy sits toward it; the wide wings are the tail's)
    wide = max(pos, key=lambda q: abs(q[0]))[2]
    flip = 1 if wide < cz else -1
    pos = [((q[0] - cx) / ln * flip, (q[1] - lo[1]) / ln, (q[2] - cz) / ln * flip) for q in pos]
    nor = [(q[0] * flip, q[1], q[2] * flip) for q in nor]
    v, t, size = write_glb(os.path.join(OUT_M, 'blackbird.glb'), 'blackbird', pos, nor, col, None, idx, copyright='Sr-71 by Kiiba (sketchfab.com/Kiiba) — CC BY 4.0')
    print(f'  blackbird        {os.path.getsize(os.path.join(F, "blackbird.glb")):7d} → {size:6d} B · {v} verts · {t} tris · span {round((hi[0] - lo[0]) / ln, 3)} × height {round((hi[1] - lo[1]) / ln, 3)} × 1 long (nose +z)')
    # THE SAUCERS (Poly by Google): a palette texture → vertex colours; no normals in the file → computed; 1 across, the hull's foot on y = 0
    for name, cut in (('ufo', 10.0), ('mothership', None)):
        j, bn = read_glb(os.path.join(F, name + '.glb'))
        im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]
        img = Image.open(io.BytesIO(bn[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')
        W, H = img.size; px = img.load()
        p = j['meshes'][0]['primitives'][0]
        P, UV = accessor(j, bn, p['attributes']['POSITION']), accessor(j, bn, p['attributes']['TEXCOORD_0'])
        I = [x[0] for x in accessor(j, bn, p['indices'])]
        if cut is not None:   # (THE UFO flies: its three landing legs — everything below the hull's own foot — are left out)
            I = [i for t in range(0, len(I), 3) if min(P[I[t + k]][1] for k in range(3)) >= cut for i in I[t: t + 3]]
        cpos, cnor, src = crease_normals(P, I)
        ccol = []
        for vtx in src:
            u, vv = UV[vtx]; ccol.append(px[min(W - 1, max(0, int(u * W))), min(H - 1, max(0, int(vv * H)))][:3])
        lo = [min(q[k] for q in cpos) for k in range(3)]; hi = [max(q[k] for q in cpos) for k in range(3)]
        d = max(hi[0] - lo[0], hi[2] - lo[2]); cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
        cpos = [((q[0] - cx) / d, (q[1] - lo[1]) / d, (q[2] - cz) / d) for q in cpos]
        v, t, size = write_glb(os.path.join(OUT_M, name + '.glb'), name, cpos, cnor, ccol, None, list(range(len(cpos))), copyright='Flying saucer: Poly by Google (poly.pizza) — CC BY 3.0')
        print(f'  {name:16s} {os.path.getsize(os.path.join(F, name + ".glb")):7d} → {size:6d} B · {v} verts · {t} tris · 1 across × {round((hi[1] - lo[1]) / d, 3)} tall · colours {sorted(set(ccol))}')
    shutil.copyfile(os.path.join(F, 'LICENSE.txt'), os.path.join(OUT_M, 'LICENSE-flyers.txt'))
    credits_md()


NIGHT_TOP = 204
# (the night picture's small lights, in ITS pixels — Grok's notes + H2's table: the red aviation lights · the windows that flicker [x, y, w, h])
NIGHT_LIGHTS = [(406, 426), (801, 484), (822, 485), (850, 446), (867, 447), (1136, 434), (1200, 481), (140, 448)]
NIGHT_NEON = [(307, 515, 32, 25), (430, 493, 23, 36), (1027, 532, 33, 15), (109, 537, 29, 13), (964, 516, 23, 20)]


def skyline():
    im = Image.open(os.path.join(SRC, 'backdrop', 'skyline-night.png')).convert('RGB')
    W, H = im.size
    # (H6B — THE NIGHT CROP: rows 204 … 636 of 720 — the stars, the city, its waterline at the band's foot (the sea wall stands on it).
    #  H2's crop (the lower 60 %) cut the painted night landmarks' tops: the lighthouse's lamp, downtown's spires, the control tower)
    band = im.crop((0, NIGHT_TOP, W, NIGHT_TOP + 432))
    if band.width > 1600: band = band.resize((1600, round(band.height * 1600 / band.width)), Image.LANCZOS)
    out = os.path.join(ROOT, 'assets', 'jaywalk', 'skyline-night.webp')
    for q in (95, 92, 88, 84, 78, 70):
        band.save(out, 'WEBP', quality=q, method=6)
        if os.path.getsize(out) <= 150 * 1024: break
    print(f'  skyline-night.webp: {W}×{H} → {band.width}×{band.height}, q{q}, {os.path.getsize(out)} B')
    # H5B — THE DAY LOOK's band: the same shape (the band is 1280 : 432), cut so the city stands in its middle — the sky + its clouds
    # over it, the harbour's water at its foot (the foot fades into the lanes' haze). The original is only read.
    im = Image.open(os.path.join(SRC, 'backdrop', 'skyline-day.png')).convert('RGB')
    W, H = im.size
    band = im.crop((0, round(H * 0.22), W, round(H * 0.82)))
    if band.width > 1600: band = band.resize((1600, round(band.height * 1600 / band.width)), Image.LANCZOS)
    out = os.path.join(ROOT, 'assets', 'jaywalk', 'skyline-day.webp')
    for q in (95, 92, 88, 84, 78, 70):
        band.save(out, 'WEBP', quality=q, method=6)
        if os.path.getsize(out) <= 150 * 1024: break
    print(f'  skyline-day.webp: {W}×{H} → {band.width}×{band.height}, q{q}, {os.path.getsize(out)} B')
    # H5C — THE PAINTED SKYLINES (the owner, Nov 16): 8 day pictures — the SAME picture as skyline-day with that area's landmark painted
    # in (Grok: backdrop/areas/skyline-day-<n>-<name>.png; horizon row 444 / 720 in all, the middle top clear) — the SAME crop as
    # skyline-day.webp, so the band can cross-fade them at a gate. Named by the area's id (areas.js#LOOKS). The originals are only read.
    for n, src_id, aid in ((1, 'docks', 'docks'), (2, 'fish-market', 'fish'), (3, 'rail-yard', 'yard'), (4, 'bridge', 'bridge'), (5, 'downtown', 'downtown'), (6, 'canal', 'canal'), (7, 'lighthouse', 'lighthouse'), (8, 'airfield', 'airfield')):
        im = Image.open(os.path.join(SRC, 'backdrop', 'areas', f'skyline-day-{n}-{src_id}.png')).convert('RGB')
        W, H = im.size
        assert (W, H) == (1280, 720), (W, H)
        band = im.crop((0, round(H * 0.22), W, round(H * 0.82)))
        out = os.path.join(ROOT, 'assets', 'jaywalk', f'skyline-day-{aid}.webp')
        for q in (95, 92, 88, 84, 78, 70):
            band.save(out, 'WEBP', quality=q, method=6)
            if os.path.getsize(out) <= 150 * 1024: break
        print(f'  skyline-day-{aid}.webp: {band.width}×{band.height}, q{q}, {os.path.getsize(out)} B')
    # H6B — THE PAINTED NIGHT SKYLINES (the owner, Nov 17): 8 night pictures — skyline-night with that area's landmark painted in, lit
    # (Grok: backdrop/areas/skyline-night-<n>-<name>.png; pixel-identical outside the landmark) — the SAME crop as skyline-night.webp
    # (rows 204 … 636), so the band cross-fades them at a gate exactly as the day set. The originals are only read.
    base_night = Image.open(os.path.join(SRC, 'backdrop', 'skyline-night.png')).convert('RGB')
    for n, src_id, aid in ((1, 'docks', 'docks'), (2, 'fish-market', 'fish'), (3, 'rail-yard', 'yard'), (4, 'bridge', 'bridge'), (5, 'downtown', 'downtown'), (6, 'canal', 'canal'), (7, 'lighthouse', 'lighthouse'), (8, 'airfield', 'airfield')):
        im = Image.open(os.path.join(SRC, 'backdrop', 'areas', f'skyline-night-{n}-{src_id}.png')).convert('RGB')
        W, H = im.size
        assert (W, H) == (1280, 720), (W, H)
        band = im.crop((0, NIGHT_TOP, W, NIGHT_TOP + 432))
        # (THE NIGHT's LIFE the landmark covers — skyline.js#SKY_OFF: a blinking light / a flickering window whose surround the landmark changed)
        d = ImageChops.difference(im, base_night).convert('L').point(lambda v: 255 if v > 10 else 0); px = d.load()
        off_l = [i for i, (x, y) in enumerate(NIGHT_LIGHTS) if sum(1 for yy in range(y - 9, y + 10) for xx in range(x - 9, x + 10) if px[xx, yy]) > 12]
        off_n = [i for i, (x, y, w, h) in enumerate(NIGHT_NEON) if sum(1 for yy in range(y - 2, y + h + 2) for xx in range(x - 2, x + w + 2) if px[xx, yy]) > 6]
        print(f'    {aid}: the landmark covers lights {off_l} · windows {off_n}')
        out = os.path.join(ROOT, 'assets', 'jaywalk', f'skyline-night-{aid}.webp')
        for q in (95, 92, 88, 84, 78, 70):
            band.save(out, 'WEBP', quality=q, method=6)
            if os.path.getsize(out) <= 150 * 1024: break
        print(f'  skyline-night-{aid}.webp: {band.width}×{band.height}, q{q}, {os.path.getsize(out)} B')


def wav16(src, dst):
    w = wave.open(src, 'rb'); n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
    raw = w.readframes(n); w.close()
    assert ch == 1 and sw == 3, (ch, sw)
    out = bytearray()
    for k in range(n):
        s = int.from_bytes(raw[k * 3: k * 3 + 3], 'little', signed=True)
        out += struct.pack('<h', max(-32768, min(32767, (s + 128) >> 8)))
    o = wave.open(dst, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(bytes(out)); o.close()
    return n, sr


def sounds():
    total = 0
    for f in sorted(os.listdir(os.path.join(SRC, 'sfx'))):
        s = os.path.join(SRC, 'sfx', f)
        if f.startswith('respawn'): continue   # (H4 — ONE LIFE EVERYWHERE: no respawn, so no respawn sound)
        if f.startswith('car-pass'): continue   # (H5B — the owner: the car-pass near-miss whoosh is REMOVED from the game)
        if f.startswith('train-bell') or f.startswith('landmark'): continue   # (H5C — the owner: the old bells + the landmark ping are REPLACED: sfx3 + sfx4, below)
        if f.startswith('lights-die'): continue   # (BEFORE THE FLIP — the owner: THE STOPWATCH (sfx5) replaces the lights dying)
        if f.startswith('new-best'): continue   # (H6B — the owner: NEW BEST = its B take — copied in as new-best.mp3, below; take A (the sparkle) is THE AREA ARRIVAL's alone)
        if f.endswith('.mp3') and not f.startswith('train-bell'):
            shutil.copyfile(s, os.path.join(OUT_A, f)); total += os.path.getsize(s)
        elif f.endswith('.wav'):
            n, sr = wav16(s, os.path.join(OUT_A, f)); total += os.path.getsize(os.path.join(OUT_A, f))
            print(f'  {f}: 24-bit → 16-bit mono, {n} samples @ {sr} Hz (the loop = the whole file), {os.path.getsize(os.path.join(OUT_A, f))} B')
    # NEW SOUNDS (Dec 24 — docs/games/jaywalk-notes.md): hit, horn, train-bell, train-horn + train-pass are the owner's ElevenLabs picks now, copied by hand —
    # a re-run of this step writes the OLD ones back (+ the old CREDITS.md): restore those files from git after it.
    # H5C — THE TRAIN SOUNDS = set B (sfx3: the bell — already a 16-bit mono WAV, the whole file is the loop: copied byte for byte — +
    # the horn) and THE AREA ARRIVAL (sfx4). The originals are only read.
    # BEFORE THE FLIP (the owner, Nov 17 — sfx5): THE STOPWATCH (a 16-bit mono WAV — the whole file is the loop, like the bell), THE TRUCK
    # HORN, + THE AREA ARRIVAL replaced (sfx5's area-arrive — "Success", the delivery's BEST; the sparkle of sfx4 is retired)
    for folder, f in (('sfx3', 'train-bell.wav'), ('sfx3', 'train-horn.mp3'), ('sfx5', 'area-arrive.mp3'), ('sfx5', 'stopwatch-tick.wav'), ('sfx5', 'truck-horn.mp3')):
        s = os.path.join(SRC, folder, f)
        if f.endswith('.wav'):
            w = wave.open(s, 'rb'); assert (w.getnchannels(), w.getsampwidth()) == (1, 2), f; n, sr = w.getnframes(), w.getframerate(); w.close()
            print(f'  {f}: 16-bit mono, {n} samples @ {sr} Hz (the loop = the whole file)')
        shutil.copyfile(s, os.path.join(OUT_A, f)); total += os.path.getsize(s)
    # H6B — NEW BEST = take B ("Fantasy Achievement Unlock Magical Stinger" — TommasoMotteran, CC BY 4.0): ONE take, named new-best.mp3
    shutil.copyfile(os.path.join(SRC, 'sfx', 'new-best-b.mp3'), os.path.join(OUT_A, 'new-best.mp3')); total += os.path.getsize(os.path.join(SRC, 'sfx', 'new-best-b.mp3'))
    for gone in ('train-bell-b.wav', 'landmark.mp3', 'new-best-b.mp3', 'lights-die.mp3'):   # (… and what they replace leaves the folder)
        if os.path.exists(os.path.join(OUT_A, gone)): os.remove(os.path.join(OUT_A, gone))
    # CREDITS.md: every file's source lines from notes.txt (the DELIVERED FILES block) + the CC BY block
    notes = open(os.path.join(SRC, 'sfx', 'notes.txt'), encoding='utf-8').read()
    body = notes.split('DELIVERED FILES')[1].split('CREDITS BLOCK')[0]
    rows = []
    for m in re.finditer(r'^(\S[^\n]*?)\s+\(([^)]*s)\)\s+(CC[^\n]*)\n((?:  [^\n]*\n)+)', body, re.M):
        files, dur, lic, rest = m.group(1), m.group(2), m.group(3).strip(), m.group(4)
        get = lambda k: (re.search(r'^\s+' + k + r':\s+(.*)$', rest, re.M) or [None, ''])[1].strip()
        if 'train-bell' in files: files = files.split(' / ')[0]   # (only the WAV ships: the loop)
        if files.startswith(('car-pass', 'respawn', 'train-bell', 'landmark', 'new-best', 'lights-die')): continue   # (not shipped: H4 — respawn, H5B — car-pass, H5C — the old bells + the landmark ping; H6B — new-best: its own row below)
        rows.append(f'| {files} | {get("Title")} | {get("Author")} | {lic.replace("  -- credit required", " — CREDIT REQUIRED")} | {get("Source")} |')
    blk = notes.split('CREDITS BLOCK')[1] if 'CREDITS BLOCK' in notes else ''
    by = blk[blk.index('\n', blk.index('====')) + 1:].split('All other delivered files')[0].strip() if '====' in blk else ''   # (the delivery's own CC BY block: the exact lines)
    md = ['# JAYWALK — the sounds\' credits', '',
          'Copied from the owner\'s delivery (Downloads\\grok\\jaywalk\\sfx\\notes.txt, Nov 12 2026) by `scripts/build-jaywalk-assets.py`. Every pick +',
          'every `-b` backup is here for THE SOUND AUDITION (/jaywalk-lab → SOUNDS); the unpicked ones leave once the owner has chosen (their',
          'credit lines with them). The train bells ship as 16-bit mono WAV — the whole file is the loop (MP3 / AAC padding would click).',
          'H5B (the owner, Nov 16): the two CAR-PASS takes are GONE (the near-miss whoosh was removed from the game) — never copied in again.', '',
          'H5C (the owner, Nov 16): THE TRAIN SOUNDS = set B (the delivery\'s sfx3 folder) — the old bells (both takes) are GONE, the train HORN',
          'is new; THE AREA ARRIVAL (the sfx4 folder) replaces the landmark ping (gone). The bell + the horn are CC BY: their credit is REQUIRED.', '',
          'H6B (the owner, Nov 17): NEW BEST = its B take, shipped as `new-best.mp3` (ONE take: the sparkle — take A — is THE AREA ARRIVAL\'s alone).',
          'It is CC BY 4.0: its credit is REQUIRED. The game\'s credits (☰ → Credits) carry every line below — `js/ui/credits.js`.', '',
          'BEFORE THE FLIP (the owner, Nov 17 — the delivery\'s sfx5 folder): THE STOPWATCH (a WAV loop) REPLACES the lights dying (gone), THE TRUCK',
          'HORN is new, THE AREA ARRIVAL is replaced ("Success" — the sparkle is gone). All three CC0.', '',
          '| file | title | author | licence | source |', '| --- | --- | --- | --- | --- |', *rows,
          '| train-bell.wav | Railroad Crossing Bell | Brylon Terry (SoundBible.com) | CC BY 3.0 — CREDIT REQUIRED | https://soundbible.com/2070-Railroad-Crossing-Bell.html |',
          '| train-horn.mp3 | Train Diesel Double Horn from Class 142 with Reverb | AMBIOSIS | CC BY 4.0 — CREDIT REQUIRED | https://freesound.org/s/316689/ |',
          '| area-arrive.mp3 | Success | Sjonas88 | CC0 1.0 | https://freesound.org/s/538554/ |',
          '| stopwatch-tick.wav | Chronograph #2 | Joseph SARDIN (BigSoundBank) | CC0 1.0 | https://bigsoundbank.com/stopwatch-2-s2138.html |',
          '| truck-horn.mp3 | Truck Horn | Pierre SIBANARCO (BigSoundBank) | CC0 1.0 | https://bigsoundbank.com/truck-horn-s2721.html |',
          '| new-best.mp3 | Fantasy Achievement Unlock Magical Stinger | TommasoMotteran | CC BY 4.0 — CREDIT REQUIRED | https://freesound.org/people/TommasoMotteran/sounds/859080/ |', '',
          '## CC BY — these need their credit in the game\'s credits (☰ → CREDITS) when they ship in play', '', '```', by, '',
          '"Railroad Crossing Bell" by Brylon Terry (SoundBible.com), CC BY 3.0. https://soundbible.com/2070-Railroad-Crossing-Bell.html',
          '"Train Diesel Double Horn from Class 142 with Reverb" by AMBIOSIS (Freesound), CC BY 4.0. https://freesound.org/s/316689/', '```', '',
          'Credit appreciated, not required: "Success" by Sjonas88 (Freesound), CC0 1.0. https://freesound.org/s/538554/ · "Chronograph #2" by Joseph SARDIN',
          '(BigSoundBank), CC0 1.0. https://bigsoundbank.com/stopwatch-2-s2138.html · "Truck Horn" by Pierre SIBANARCO (BigSoundBank), CC0 1.0.',
          'https://bigsoundbank.com/truck-horn-s2721.html', '',
          '3D models: Kenney — kenney.nl (CC0) — `assets/jaywalk/models/LICENSE.txt`.', '']
    open(os.path.join(OUT_A, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(md))
    print(f'  sounds: {total} B in {len([f for f in os.listdir(OUT_A) if not f.endswith(".md")])} files + CREDITS.md ({len(rows)} rows)')


# ---- J4 — WINTER: THE SEASONAL PACK (Kenney Holiday Kit 2.0, CC0 — Grok's delivery winter folder, quantized GLBs; the originals only read)
#   → assets/jaywalk/winter/: snow-pine · xmas-tree (the tree + its presents baked in: ONE mesh, no extra draw call) · snowman.
#   The same re-pack as the 12 (one mesh, the colormap in vertex colours, KHR_mesh_quantization). Fetched ONLY in season (Dec 1 → Mar 1) or
#   when the lab forces a date — js/games/jaywalk/winter.js; never in JAYWALK's preload graph (outside its 2,600 KB line; its own cap 150 KB).
WINTER_TREE = os.environ.get('JW_XMAS_TREE', 'christmas-tree')   # (THE PICK — docs/jaywalk.md "J4": Kenney's DECORATED tree (garlands, baubles, its star) + the code-drawn lights — the plain one read bare by day)
def winter():
    W = os.path.join(SRC, 'winter'); OUT_W = os.path.join(ROOT, 'assets', 'jaywalk', 'winter'); os.makedirs(OUT_W, exist_ok=True)
    QUANT[0] = True
    def load(name):
        j, bn = read_glb(os.path.join(W, name + '.glb'))
        im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]
        img = Image.open(io.BytesIO(bn[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGBA')
        pos, nor, col, idx = flatten(j, bn, img)
        lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
        cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
        return [(p[0] - cx, p[1] - lo[1], p[2] - cz) for p in pos], nor, col, idx
    def place(m, s, ry, at):
        pos, nor, col, idx = m; c, sn = math.cos(ry), math.sin(ry)
        rot = lambda v: (v[0] * c + v[2] * sn, v[1], -v[0] * sn + v[2] * c)
        return [tuple(rot(p)[k] * s + at[k] for k in range(3)) for p in pos], [rot(n) for n in nor], col, idx
    def merge(*ms):
        P, Nn, C, I = [], [], [], []
        for pos, nor, col, idx in ms: base = len(P); P += pos; Nn += nor; C += col; I += [base + i for i in idx]
        return P, Nn, C, I
    total = 0
    def out(name, m, src_bytes):
        nonlocal total
        pos, nor, col, idx = m
        v, t, size = write_glb(os.path.join(OUT_W, name + '.glb'), name, pos, nor, col, None, idx)
        lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
        total += size
        print(f'  winter/{name:12s} {src_bytes:7d} → {size:6d} B · {v} verts · {t} tris · {round(hi[0] - lo[0], 2)} × {round(hi[1] - lo[1], 2)} × {round(hi[2] - lo[2], 2)}')
    sz = lambda *ns: sum(os.path.getsize(os.path.join(W, n + '.glb')) for n in ns)
    for n in ('snow-pine', 'snowman'): out(n, load(n), sz(n))   # (the candy cane DROPPED — the draw-call limit: docs/jaywalk.md "J4")
    # THE CHRISTMAS TREE: the pick + its presents at its foot, in front (toward the camera, +z) — inside its own cell at the scene's scale
    tree = load(WINTER_TREE); th = max(p[1] for p in tree[0]); k = th / 1.92   # (the presents sized to the plain tree's 1.92 m)
    big, small = load('present-large'), load('present-small')
    out('xmas-tree', merge(tree, place(big, 0.5 * k, 0.5, (0.4 * k, 0, 0.42 * k)), place(small, 0.52 * k, -0.35, (-0.42 * k, 0, 0.36 * k)), place(small, 0.42 * k, 0.9, (0.02 * k, 0, 0.56 * k))), sz(WINTER_TREE, 'present-large', 'present-small'))
    QUANT[0] = False
    shutil.copyfile(os.path.join(W, 'License.txt'), os.path.join(OUT_W, 'LICENSE-kenney-holiday-kit.txt'))
    credits_md()
    print(f'  THE SEASONAL PACK: {total} B ({total / 1024:.1f} KB — the cap 150 KB) · the tree: {WINTER_TREE}')


# ---- VARIETY A — THE LEAF PILE (Polyfork "Raked Leaf Pile", CC BY 4.0 — Grok's delivery autumn folder; the original only read)
#   → assets/jaywalk/autumn/leaf-pile.glb: its two meshes as ONE, its baked vertex colours (linear floats) → the sRGB bytes the game's other
#   models carry, BRIGHTENED + WARMED (as delivered it read dark beside the autumn trees in both looks), re-packed as the 12.
PILE_LIFT = (1.55, 1.42, 1.0)   # (× each linear channel before the sRGB curve: warmer + brighter — red / gold lifted, blue held)
PILE_FLOOR = 0.06               # (+ a little light in the deepest leaves: no black holes between them at 390)
def autumn():
    A = os.path.join(SRC, 'autumn'); OUT_A2 = os.path.join(ROOT, 'assets', 'jaywalk', 'autumn'); os.makedirs(OUT_A2, exist_ok=True)
    src = os.path.join(A, 'leaf-pile.glb'); j, bn = read_glb(src)
    pos, nor, col, idx = [], [], [], []
    def walk(ni, T):
        n = j['nodes'][ni]; t = n.get('translation', [0, 0, 0]); assert 'rotation' not in n and 'scale' not in n and 'matrix' not in n, n
        wt = [T[k] + t[k] for k in range(3)]
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                base = len(pos); a = p['attributes']
                P, Nn, C = accessor(j, bn, a['POSITION']), accessor(j, bn, a['NORMAL']), accessor(j, bn, a['COLOR_0'])
                pos.extend((q[0] + wt[0], q[1] + wt[1], q[2] + wt[2]) for q in P); nor.extend(Nn)
                col.extend(tuple(srgb8(c[k] * PILE_LIFT[k] + PILE_FLOOR * (1, 0.6, 0.2)[k]) for k in range(3)) for c in C)
                idx.extend(base + x[0] for x in accessor(j, bn, p['indices']))
        for c in n.get('children', []): walk(c, wt)
    for ni in j['scenes'][j.get('scene', 0)]['nodes']: walk(ni, [0, 0, 0])
    lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
    cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
    pos = [(p[0] - cx, p[1] - lo[1], p[2] - cz) for p in pos]
    v, t, size = write_glb(os.path.join(OUT_A2, 'leaf-pile.glb'), 'leaf-pile', pos, nor, col, None, idx, copyright='Raked Leaf Pile by Polyfork (https://polyfork.dev/asset/raked-leaf-pile-a0d860) — CC BY 4.0')
    open(os.path.join(OUT_A2, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n').write(
        '# JAYWALK — THE SEASONAL PACK: autumn\n\n- `leaf-pile.glb` — Raked Leaf Pile by Polyfork — https://polyfork.dev/asset/raked-leaf-pile-a0d860 (CC BY 4.0, '
        'https://creativecommons.org/licenses/by/4.0/). Changes: its two meshes merged into one, its vertex colours brightened + warmed, re-packed '
        '(quantized) by `scripts/build-jaywalk-assets.py`. This credit is REQUIRED wherever the model ships (the game\'s CREDITS carry it).\n')
    credits_md()
    print(f'  autumn/leaf-pile {os.path.getsize(src):7d} → {size:6d} B · {v} verts · {t} tris · {round(hi[0] - lo[0], 3)} × {round(hi[1] - lo[1], 3)} × {round(hi[2] - lo[2], 3)}')


# ---- VARIETY B1 — THE AREA TRAFFIC (variety\ + variety\round2\ + variety\long\ — docs/jaywalk.md "VARIETY B1"): 15 vehicles, re-packed as the 12
#  (ONE mesh, vertex colours, KHR_mesh_quantization): Kenney's Car Kit (its colormap read from the untouched zip — the GLBs only point at it),
#  the Poly Pizza / Quaternius / Teh_Bucket files (their materials' flat colours), Polyfork's (their vertex colours) — every node's TRS / matrix
#  applied; each turned to face +z (as Kenney's cars), centred, its wheels on y = 0. `paint` = the body takes the scene's tint (the plain
#  cars' palette) — the emergency + work vehicles keep their own colours. `recolor` = a material's colour (sRGB hex) set here (the school
#  bus ships 0.64 grey on every material — its yellow is given here; the tanker's olive + oxblood → a red cab + a steel tank). → assets/jaywalk/
#  variety/<id>.glb + CREDITS.md + the licences. Fetched PER AREA, ahead of it (variety.js) — never the start bundle.
KENNEY_CAR = 'Kenney (kenney.nl) — Car Kit 3.1 — CC0 1.0'
SLIM = '--fat' not in sys.argv   # (B2: the wheels slimmed + the undersides dropped; --fat = B1's files)
VARIETY_SRC = [
    # id, file (under variety\), turn (° about y → the front to +z), paint, recolor {material: hex}, copyright, credit line
    ('police', 'police.glb', 0, False, {}, KENNEY_CAR, '"police" — Kenney Car Kit 3.1 (kenney.nl), CC0 1.0'),
    ('suv', 'suv.glb', 0, True, {}, KENNEY_CAR, '"suv" — Kenney Car Kit 3.1 (kenney.nl), CC0 1.0'),
    ('sports', 'sedan-sports.glb', 0, True, {}, KENNEY_CAR, '"sedan-sports" — Kenney Car Kit 3.1 (kenney.nl), CC0 1.0'),
    ('ambulance', 'ambulance.glb', 0, False, {}, KENNEY_CAR, '"ambulance" — Kenney Car Kit 3.1 (kenney.nl), CC0 1.0'),
    ('firetruck', 'firetruck.glb', 0, False, {}, KENNEY_CAR, '"firetruck" — Kenney Car Kit 3.1 (kenney.nl), CC0 1.0'),
    ('delivery', 'delivery.glb', 0, True, {}, KENNEY_CAR, '"delivery" — Kenney Car Kit 3.1 (kenney.nl), CC0 1.0'),
    ('garbage', 'garbage-truck.glb', 0, False, {}, KENNEY_CAR, '"garbage-truck" — Kenney Car Kit 3.1 (kenney.nl), CC0 1.0'),
    ('citybus', 'round2/city-bus.glb', 0, False, {'FFFFFF': 0xe4e9ef}, '"Bus" by jeremy (https://poly.pizza/m/bsvS0E1eo4R) — CC BY 3.0', '"Bus" by jeremy — https://poly.pizza/m/bsvS0E1eo4R (CC BY 3.0)'),
    ('schoolbus', 'round2/school-bus.glb', 90, False, {'Yellow': 0xf6b40e, 'Windows': 0x27313d, 'Details': 0x22252b, 'Bumper': 0x34373d, 'Lights': 0xfff2c4, 'Wheel': 0x1e1f22},
     '"SchoolBus" from Quaternius Public Transport Pack (quaternius.com) — CC0 1.0', '"SchoolBus" — Quaternius Public Transport Pack (quaternius.com), CC0 1.0'),
    ('tanker', 'round2/fuel-tanker.glb', 90, False, {'Material.001': 0xc8352b, 'Material': 0xc9cfd6},
     '"Truck Tank" by KolosStudios (https://poly.pizza/m/64ayx6pW3O) — CC BY 3.0', '"Truck Tank" by KolosStudios — https://poly.pizza/m/64ayx6pW3O (CC BY 3.0)'),
    # (JAYWALK FINAL — the owner, Nov 24: the dump truck drove BACKWARDS — its cab is at the file's −z; turned 180°, the snowplow built from it
    #  takes its blade + beacon at the cab end)
    ('dump', 'round2/dump-truck.glb', 180, False, {}, '"Dump truck" by jeremy (https://poly.pizza/m/1BpGYg14QGD) — CC BY 3.0', '"Dump truck" by jeremy — https://poly.pizza/m/1BpGYg14QGD (CC BY 3.0)'),
    ('forklift', 'round2/forklift.glb', 0, False, {}, '"Forklift" by KolosStudios (https://poly.pizza/m/DTQBuenKJY) — CC BY 3.0', '"Forklift" by KolosStudios — https://poly.pizza/m/DTQBuenKJY (CC BY 3.0)'),
    ('tug', 'round2/airport-tug.glb', 0, False, {}, '"Pushback Tug" by Polyfork (https://polyfork.dev/asset/pushback-tug-8eab46) — CC BY 4.0', '"Pushback Tug" by Polyfork — https://polyfork.dev/asset/pushback-tug-8eab46 (CC BY 4.0)'),
    ('semi', 'long/semi-trailer.glb', 90, False, {}, '"18 Wheeler" by Teh_Bucket (https://opengameart.org/content/semi-trailer-truck-lowpoly) — CC0 1.0', '"18 Wheeler" by Teh_Bucket — https://opengameart.org/content/semi-trailer-truck-lowpoly (CC0 1.0)'),
    ('bendy', 'long/articulated-bus.glb', 0, False, {}, 'Articulated Transit Bus by Polyfork (https://polyfork.dev/asset/articulated-transit-bus-6be725) — CC BY 4.0', 'Articulated Transit Bus by Polyfork — https://polyfork.dev/asset/articulated-transit-bus-6be725 (CC BY 4.0)'),
]


def read_acc(j, bn, i):
    """an accessor → a list of float tuples (normalized ints → 0 … 1 / −1 … 1)"""
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    n, f = N[a['type']], FMT[a['componentType']]
    size = struct.calcsize(f) * n; stride = bv.get('byteStride', size); o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    d = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}.get(a['componentType']) if a.get('normalized') else None
    out = []
    for k in range(a['count']):
        v = struct.unpack_from('<' + f * n, bn, o + k * stride)
        out.append(tuple(max(-1.0, x / d) for x in v) if d else v)
    return out


def m4_trs(n):
    if 'matrix' in n: m = n['matrix']; return [[m[c * 4 + r] for c in range(4)] for r in range(4)]   # (glTF: column-major)
    t, r, s = n.get('translation', [0, 0, 0]), n.get('rotation', [0, 0, 0, 1]), n.get('scale', [1, 1, 1])
    x, y, z, w = r
    R = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    return [[R[i][0] * s[0], R[i][1] * s[1], R[i][2] * s[2], t[i]] for i in range(3)] + [[0, 0, 0, 1]]


# VARIETY B2 — SLIMMER DOWNLOADS: a wheel node (Kenney's Car Kit: wheel-front-left … wheel-back · Polyfork's tug: wheel-fl-mesh …) is 264–428
# triangles of a car's ~2,300 — from the game's camera (a car ≈ 40 px at 390) a 10-sided wheel reads the same: WHEEL_SEG sides, the tread, the
# outer face = a tyre ring + its hub (the wheel's own two colours: the darkest + the lightest it had), a plain inner cap. ~60 triangles.
WHEEL_NODE = re.compile(r'^wheel-(front|back)-(left|right)$|^wheel-back$|^wheel-(fl|fr|rl|rr)-mesh$')
WHEEL_SEG = 10
def low_wheel(P, C, cx_body=0.0):
    """P: the wheel's vertices (world), C: their sRGB bytes → (pos, nor, col, idx) of a low wheel in the same box"""
    lo = [min(p[k] for p in P) for k in range(3)]; hi = [max(p[k] for p in P) for k in range(3)]
    ext = [hi[k] - lo[k] for k in range(3)]; ax = ext.index(min(ext)); u, v = [k for k in range(3) if k != ax]
    ctr = [(lo[k] + hi[k]) / 2 for k in range(3)]; r = max(ext[u], ext[v]) / 2; hw = ext[ax] / 2
    lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
    from collections import Counter
    cnt = Counter(C); common = [c for c, _ in cnt.most_common(6)]
    tyre = min(common, key=lum); hub = max(common, key=lum)
    out = 1 if ctr[ax] >= cx_body else -1   # (the outer face: away from the body's middle)
    pos, nor, col, idx = [], [], [], []
    def vtx(a_u, a_v, a_ax, n, c):
        p = [0, 0, 0]; p[u] = ctr[u] + a_u; p[v] = ctr[v] + a_v; p[ax] = ctr[ax] + a_ax
        q = [0, 0, 0]; q[u], q[v], q[ax] = n
        pos.append(tuple(p)); nor.append(tuple(q)); col.append(c); return len(pos) - 1
    import math as m
    ang = [2 * m.pi * i / WHEEL_SEG for i in range(WHEEL_SEG)]
    # the tread (smooth radial normals)
    ra = [vtx(r * m.cos(a), r * m.sin(a), -hw, (m.cos(a), m.sin(a), 0), tyre) for a in ang]
    rb = [vtx(r * m.cos(a), r * m.sin(a), hw, (m.cos(a), m.sin(a), 0), tyre) for a in ang]
    for i in range(WHEEL_SEG):
        k = (i + 1) % WHEEL_SEG; idx += [ra[i], rb[i], rb[k], ra[i], rb[k], ra[k]]
    # the outer face: a tyre ring (r → 0.62 r) + the hub (0.62 r → the centre, a touch proud)
    for side in (out, -out):
        n = (0, 0, side); z = side * hw
        if side == out:
            o1 = [vtx(r * m.cos(a), r * m.sin(a), z, n, tyre) for a in ang]
            o2 = [vtx(0.62 * r * m.cos(a), 0.62 * r * m.sin(a), z, n, tyre) for a in ang]
            h1 = [vtx(0.62 * r * m.cos(a), 0.62 * r * m.sin(a), z + side * 0.04 * hw, n, hub) for a in ang]
            hc = vtx(0, 0, z + side * 0.08 * hw, n, hub)
            for i in range(WHEEL_SEG):
                k = (i + 1) % WHEEL_SEG; idx += [o1[i], o1[k], o2[k], o1[i], o2[k], o2[i], h1[i], h1[k], hc]
        else:
            c1 = [vtx(r * m.cos(a), r * m.sin(a), z, n, tyre) for a in ang]; cc = vtx(0, 0, z, n, tyre)
            for i in range(WHEEL_SEG):
                k = (i + 1) % WHEEL_SEG; idx += [c1[i], c1[k], cc]
    # each triangle facing its normal's way (the writer keeps the order; the game draws front faces)
    for t in range(0, len(idx), 3):
        a, b, c = (pos[i] for i in idx[t:t + 3]); e1 = [b[k] - a[k] for k in range(3)]; e2 = [c[k] - a[k] for k in range(3)]
        fn = (e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]); nn = nor[idx[t]]
        cen = [(a[k] + b[k] + c[k]) / 3 - ctr[k] for k in range(3)]
        want = nn if abs(sum(x * x for x in nn)) > 0 else cen
        if sum(fn[k] * want[k] for k in range(3)) < 0: idx[t + 1], idx[t + 2] = idx[t + 2], idx[t + 1]
    return pos, nor, col, idx

def drop_down(pos, nor, idx, k=-0.6):
    """the triangles whose three normals all point DOWN (the undersides — the game's camera is always above) left out"""
    out = []
    for t in range(0, len(idx), 3):
        if all(nor[i][1] < k for i in idx[t:t + 3]): continue
        out += idx[t:t + 3]
    return out

def seen_only(pos, idx, res=384):
    """B2 — THE HIDDEN INSIDES OUT: the triangles that win at least one pixel when the model is drawn (orthographic, a depth buffer) from the
    directions the game's camera can see it — every azimuth (a vehicle drives either way, turned) at 30 · 55 · 80° up + straight down — are
    kept; the rest (seats behind opaque glass, chassis members, undersides, faces inside faces) never reach a screen. Needs numpy (python -P -E)."""
    import numpy as np
    P = np.array(pos, dtype=np.float64); T = np.array(idx, dtype=np.int64).reshape(-1, 3)
    keep = np.zeros(len(T), bool)
    c = (P.max(0) + P.min(0)) / 2; R = np.linalg.norm(P - c, axis=1).max() or 1
    dirs = [(0.0, 1.0, 0.0)] + [(math.cos(e) * math.cos(a), math.sin(e), math.cos(e) * math.sin(a)) for e in (math.radians(30), math.radians(55), math.radians(80)) for a in [k * math.pi / 4 for k in range(8)]]
    for d in dirs:
        f = np.array(d); f /= np.linalg.norm(f)
        up = np.array([0.0, 0.0, 1.0]) if abs(f[1]) > 0.99 else np.array([0.0, 1.0, 0.0])
        rgt = np.cross(up, f); rgt /= np.linalg.norm(rgt); u2 = np.cross(f, rgt)
        Q = P - c; sx = (Q @ rgt / R * 0.5 + 0.5) * (res - 1); sy = (Q @ u2 / R * 0.5 + 0.5) * (res - 1); dz = Q @ f   # (dz: nearer the eye = larger)
        zb = np.full((res, res), -1e18); ib = np.full((res, res), -1, np.int64)
        for ti, (a, b, cc) in enumerate(T):
            x0, y0, x1, y1, x2, y2 = sx[a], sy[a], sx[b], sy[b], sx[cc], sy[cc]
            area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if abs(area) < 1e-12: continue
            if area < 0 and False: continue
            lx, hx = int(max(0, math.floor(min(x0, x1, x2)))), int(min(res - 1, math.ceil(max(x0, x1, x2))))
            ly, hy = int(max(0, math.floor(min(y0, y1, y2)))), int(min(res - 1, math.ceil(max(y0, y1, y2))))
            if hx < lx or hy < ly: continue
            gx, gy = np.meshgrid(np.arange(lx, hx + 1) + 0.0, np.arange(ly, hy + 1) + 0.0)
            w0 = ((x1 - gx) * (y2 - gy) - (x2 - gx) * (y1 - gy)) / area; w1 = ((x2 - gx) * (y0 - gy) - (x0 - gx) * (y2 - gy)) / area; w2 = 1 - w0 - w1
            m = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
            if not m.any():   # (a sliver under a pixel: its nearest pixel stands in)
                m = np.zeros_like(m); m[int(round((y0 + y1 + y2) / 3)) - ly if 0 <= int(round((y0 + y1 + y2) / 3)) - ly < m.shape[0] else 0, int(round((x0 + x1 + x2) / 3)) - lx if 0 <= int(round((x0 + x1 + x2) / 3)) - lx < m.shape[1] else 0] = True
                w0 = w1 = w2 = np.full(m.shape, 1 / 3)
            z = w0 * dz[a] + w1 * dz[b] + w2 * dz[cc]
            sub = zb[ly:hy + 1, lx:hx + 1]; win = m & (z > sub)
            sub[win] = z[win]; ib[ly:hy + 1, lx:hx + 1][win] = ti
        keep[np.unique(ib[ib >= 0])] = True
    return [int(i) for t in T[keep] for i in t]

def flatten_any(j, bn, img, recolor, slim=False):
    """every primitive in the scene's space → pos, nor, sRGB colour bytes, idx. A vertex's colour = the material's base colour × its COLOR_0
    × its texture (sampled at its UV) — the glTF rule, in linear light, then the sRGB byte. B2 `slim`: the wheel nodes → low_wheel"""
    px = img.load() if img else None
    pos, nor, col, idx = [], [], [], []
    def lin(c8): c = c8 / 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    def walk(ni, M):
        n = j['nodes'][ni]; W = m_mul(M, m4_trs(n))
        if 'mesh' in n and slim and WHEEL_NODE.match(n.get('name', '')):
            sub = flatten_one(j, bn, px, img, recolor, n, W, lin)
            wp, wn, wc, wi = low_wheel(sub[0], sub[2])
            b0 = len(pos); pos.extend(wp); nor.extend(wn); col.extend(wc); idx.extend(b0 + i for i in wi)
            for c in n.get('children', []): walk(c, W)
            return
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                assert p.get('mode', 4) == 4
                a = p['attributes']; mat = j['materials'][p['material']] if 'material' in p else {}
                pbr = mat.get('pbrMetallicRoughness', {}); base = list(pbr.get('baseColorFactor', [1, 1, 1, 1]))[:3]
                if mat.get('name') in recolor: h = recolor[mat['name']]; base = [lin((h >> 16) & 255), lin((h >> 8) & 255), lin(h & 255)]
                tex = px if 'baseColorTexture' in pbr and px else None
                P, Nn = read_acc(j, bn, a['POSITION']), read_acc(j, bn, a['NORMAL'])
                C = read_acc(j, bn, a['COLOR_0']) if 'COLOR_0' in a else None
                UV = read_acc(j, bn, a['TEXCOORD_0']) if tex and 'TEXCOORD_0' in a else None
                b0 = len(pos)
                for k in range(len(P)):
                    q = P[k]; pos.append(tuple(W[i][0] * q[0] + W[i][1] * q[1] + W[i][2] * q[2] + W[i][3] for i in range(3)))
                    v = Nn[k]; nn = [W[i][0] * v[0] + W[i][1] * v[1] + W[i][2] * v[2] for i in range(3)]; ln = (nn[0] ** 2 + nn[1] ** 2 + nn[2] ** 2) ** 0.5 or 1
                    nor.append(tuple(x / ln for x in nn))
                    c = list(base)
                    if C: c = [c[i] * C[k][i] for i in range(3)]
                    if UV: Wd, Hd = img.size; s = px[min(Wd - 1, max(0, int(UV[k][0] * Wd))), min(Hd - 1, max(0, int(UV[k][1] * Hd)))]; c = [c[i] * lin(s[i]) for i in range(3)]
                    col.append(tuple(srgb8(x) for x in c))
                idx.extend(b0 + x[0] for x in read_acc(j, bn, p['indices'])) if 'indices' in p else idx.extend(range(b0, len(pos)))
        for c in n.get('children', []): walk(c, W)
    for ni in j['scenes'][j.get('scene', 0)]['nodes']: walk(ni, [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]])
    return pos, nor, col, idx


def flatten_one(j, bn, px, img, recolor, n, W, lin):
    """one node's primitives in the scene's space → pos, nor, sRGB colour bytes (flatten_any's rule)"""
    pos, nor, col = [], [], []
    for p in j['meshes'][n['mesh']]['primitives']:
        a = p['attributes']; mat = j['materials'][p['material']] if 'material' in p else {}
        pbr = mat.get('pbrMetallicRoughness', {}); base = list(pbr.get('baseColorFactor', [1, 1, 1, 1]))[:3]
        if mat.get('name') in recolor: h = recolor[mat['name']]; base = [lin((h >> 16) & 255), lin((h >> 8) & 255), lin(h & 255)]
        tex = px if 'baseColorTexture' in pbr and px else None
        P, Nn = read_acc(j, bn, a['POSITION']), read_acc(j, bn, a['NORMAL'])
        C = read_acc(j, bn, a['COLOR_0']) if 'COLOR_0' in a else None
        UV = read_acc(j, bn, a['TEXCOORD_0']) if tex and 'TEXCOORD_0' in a else None
        for k in range(len(P)):
            q = P[k]; pos.append(tuple(W[i][0] * q[0] + W[i][1] * q[1] + W[i][2] * q[2] + W[i][3] for i in range(3)))
            nor.append(Nn[k])
            c = list(base)
            if C: c = [c[i] * C[k][i] for i in range(3)]
            if UV: Wd, Hd = img.size; s_ = px[min(Wd - 1, max(0, int(UV[k][0] * Wd))), min(Hd - 1, max(0, int(UV[k][1] * Hd)))]; c = [c[i] * lin(s_[i]) for i in range(3)]
            col.append(tuple(srgb8(x) for x in c))
    return pos, nor, col


# ---- VARIETY B2 — THE WINTER TRUCKS (no free model exists — Grok's winter-trucks report): built from the re-packed dump / delivery truck (the
#  model's own frame: centred, wheels on y = 0, its nose at +z) + parts in code. → its arrays + the beacon's place as VARIETY's `bar` [from the
#  nose 0 … 1 along the body, its height as a share of the model's]
def box_part(c, size, color, ry=0.0):
    hx, hy, hz = size[0] / 2, size[1] / 2, size[2] / 2; cs, sn = math.cos(ry), math.sin(ry)
    rot = lambda v: (v[0] * cs + v[2] * sn, v[1], -v[0] * sn + v[2] * cs)
    P, Nn, C, I = [], [], [], []
    for ax in range(3):
        for sg in (-1, 1):
            n = [0, 0, 0]; n[ax] = sg; u = [(ax + 1) % 3, (ax + 2) % 3]
            q = []
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                v = [0, 0, 0]; v[ax] = sg * (hx, hy, hz)[ax]; v[u[0]] = a * (hx, hy, hz)[u[0]]; v[u[1]] = b * (hx, hy, hz)[u[1]]
                r = rot(v); q.append(len(P)); P.append((r[0] + c[0], r[1] + c[1], r[2] + c[2])); Nn.append(rot(n)); C.append(color)
            I += [q[0], q[1], q[2], q[0], q[2], q[3]] if sg > 0 else [q[0], q[2], q[1], q[0], q[3], q[2]]
    # (each face toward its normal)
    for t in range(0, len(I), 3):
        a, b, cc = (P[i] for i in I[t:t + 3]); e1 = [b[k] - a[k] for k in range(3)]; e2 = [cc[k] - a[k] for k in range(3)]
        fn = (e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]); nn = Nn[I[t]]
        if sum(fn[k] * nn[k] for k in range(3)) < 0: I[t + 1], I[t + 2] = I[t + 2], I[t + 1]
    return P, Nn, C, I

def cyl_part(c, r, h, color, seg=10):
    P, Nn, C, I = [], [], [], []
    for side in (1, -1):
        cc = len(P); P.append((c[0], c[1] + side * h / 2, c[2])); Nn.append((0, side, 0)); C.append(color)
        ring = []
        for k in range(seg):
            a = 2 * math.pi * k / seg; ring.append(len(P)); P.append((c[0] + r * math.cos(a), c[1] + side * h / 2, c[2] + r * math.sin(a))); Nn.append((0, side, 0)); C.append(color)
        for k in range(seg):
            a, b = ring[k], ring[(k + 1) % seg]; I += [cc, b, a] if side > 0 else [cc, a, b]
    return P, Nn, C, I

def winter_truck(wid, pos, nor, col, idx):
    lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
    L, W, H = hi[2] - lo[2], hi[0] - lo[0], hi[1] - lo[1]
    cab = max(p[1] for p in pos if p[2] > hi[2] - 0.28 * L)   # (the cab's roof: the front quarter's top)
    parts = []
    ORANGE, DARK, AMBER = (255, 138, 26), (40, 40, 46), (255, 170, 30)
    if wid == 'plow':
        zb = hi[2] + 0.07 * L
        parts += [box_part((0, 0.25 * H, zb), (W * 1.22, 0.44 * H, 0.08 * L), ORANGE, 0.32),
                  box_part((0, 0.05 * H, zb + 0.01 * L), (W * 1.22, 0.07 * H, 0.06 * L), DARK, 0.32),
                  box_part((-0.22 * W, 0.18 * H, hi[2] + 0.03 * L), (0.07 * W, 0.07 * H, 0.08 * L), DARK),
                  box_part((0.22 * W, 0.18 * H, hi[2] + 0.03 * L), (0.07 * W, 0.07 * H, 0.08 * L), DARK)]
    else:
        parts += [box_part((0, hi[1] + 0.09 * H, lo[2] + 0.27 * L), (0.82 * W, 0.18 * H, 0.44 * L), ORANGE),
                  box_part((0, hi[1] + 0.005 * H, lo[2] + 0.27 * L), (0.62 * W, 0.04 * H, 0.38 * L), DARK),
                  cyl_part((0, 0.16 * H, lo[2] - 0.035 * L), 0.16 * W, 0.03 * H, DARK),
                  box_part((0, 0.2 * H, lo[2] - 0.02 * L), (0.06 * W, 0.1 * H, 0.06 * L), DARK)]
    bz, by = hi[2] - 0.17 * L, cab + 0.035 * H
    parts.append(box_part((0, by, bz), (0.16 * W, 0.07 * H, 0.09 * L), AMBER))
    P, Nn, C, I = list(pos), list(nor), list(col), list(idx)
    for pp, nn, cc, ii in parts:
        b0 = len(P); P += pp; Nn += nn; C += cc; I += [b0 + i for i in ii]
    lo2 = [min(p[k] for p in P) for k in range(3)]; hi2 = [max(p[k] for p in P) for k in range(3)]
    cx, cz = (lo2[0] + hi2[0]) / 2, (lo2[2] + hi2[2]) / 2
    P = [(p[0] - cx, p[1] - lo2[1], p[2] - cz) for p in P]
    bar = [round((hi2[2] - bz) / (hi2[2] - lo2[2]), 3), round((by + 0.035 * H - lo2[1]) / (hi2[1] - lo2[1]), 3)]
    return P, Nn, C, I, bar

def variety():
    import zipfile
    V = os.path.join(SRC, 'variety'); OUT_V = os.path.join(ROOT, 'assets', 'jaywalk', 'variety'); os.makedirs(OUT_V, exist_ok=True)
    zf = zipfile.ZipFile(os.path.join(V, 'original', 'kenney_car-kit.zip'))
    cm = next(n for n in zf.namelist() if n.replace('\\', '/').endswith('GLB format/Textures/colormap.png'))
    kenney_map = Image.open(io.BytesIO(zf.read(cm))).convert('RGBA')
    md = ['# JAYWALK — THE AREA TRAFFIC (VARIETY B1)', '', 'Re-packed by `scripts/build-jaywalk-assets.py --only=variety` (one mesh, vertex colours, quantized; turned to face +z, centred) — fetched per area by the game (`js/games/jaywalk/variety.js`). The CC BY credits are REQUIRED wherever these ship (the game\'s ☰ → Credits carries them).', '']
    total = 0
    winter_base = {}
    for vid, f, turn, paint, recolor, cr, line in VARIETY_SRC:
        src = os.path.join(V, f.replace('/', os.sep)); j, bn = read_glb(src)
        img = kenney_map if any('baseColorTexture' in m.get('pbrMetallicRoughness', {}) for m in j.get('materials', [])) else None
        pos, nor, col, idx = flatten_any(j, bn, img, recolor, slim=SLIM)
        if SLIM: n0 = len(idx) // 3; idx = seen_only(pos, drop_down(pos, nor, idx)); print(f'  ({vid}: {n0} → {len(idx) // 3} tris seen)')
        if SLIM:   # (only the vertices a kept triangle uses)
            used = sorted(set(idx)); rm = {o: k for k, o in enumerate(used)}
            pos = [pos[i] for i in used]; nor = [nor[i] for i in used]; col = [col[i] for i in used]; idx = [rm[i] for i in idx]
        t = math.radians(turn); c, s = math.cos(t), math.sin(t)
        rot = lambda v: (v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c)
        pos = [rot(p) for p in pos]; nor = [rot(n) for n in nor]
        lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
        cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
        pos = [(p[0] - cx, p[1] - lo[1], p[2] - cz) for p in pos]
        if vid in ('dump', 'delivery'): winter_base[vid] = (list(pos), list(nor), list(col), list(idx), cr, line)
        pm = paint_mask(pos, col, idx)[0] if paint else None
        v, tr, size = write_glb(os.path.join(OUT_V, vid + '.glb'), vid, pos, nor, col, pm, idx, copyright=cr)
        total += size
        print(f'  variety/{vid:10s} {os.path.getsize(src):7d} → {size:6d} B · {v} verts · {tr} tris · L {hi[2] - lo[2]:.2f} × W {hi[0] - lo[0]:.2f} × H {hi[1] - lo[1]:.2f}' + (f' · paint on {sum(pm)} verts' if pm else ''))
        md.append(f'- `{vid}.glb` — {line}')
    for wid, base, line in (('plow', 'dump', 'THE SNOWPLOW (VARIETY B2) — the dump truck below + a blade + a roof beacon built in code'), ('salt', 'delivery', 'THE SALT TRUCK (VARIETY B2) — the delivery truck below + a hopper, a rear spinner + a roof beacon built in code')):
        pos, nor, col, idx, cr, bl = winter_base[base]
        pos, nor, col, idx, bar = winter_truck(wid, pos, nor, col, idx)
        v, tr, size = write_glb(os.path.join(OUT_V, wid + '.glb'), wid, pos, nor, col, None, idx, copyright=cr + ' · additions: NEON SPEAKEASY (CC0)')
        total += size
        print(f'  variety/{wid:10s} (from {base}) → {size:6d} B · {v} verts · {tr} tris · the beacon at bar {bar}')
        md.append(f'- `{wid}.glb` — {line} ({bl})')
    md += ['', 'Licences: Kenney + Quaternius + Teh_Bucket — CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) · jeremy + KolosStudios — CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/) · Polyfork — CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changes to every file: merged into one mesh, colours baked into vertex colours (the school bus + the tanker recoloured), turned, centred, quantized.', '']
    open(os.path.join(OUT_V, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(md))
    shutil.copyfile(os.path.join(V, 'original', 'License-kenney-car-kit.txt'), os.path.join(OUT_V, 'LICENSE-kenney-car-kit.txt'))
    print(f'  variety: {len(VARIETY_SRC)} models, {total} B')


# ---- VARIETY B2 — AREA TREES (variety\tree-high.glb — Kenney Mini Forest · variety\round2\tree_{thin,oak,palmDetailedTall}.glb — Kenney Nature
#  Kit, all CC0) + EDGE DECORATION (variety\edge\ — Kenney kits CC0, the bus stop CC BY 3.0, the mailbox CC0): re-packed as the 12 (one mesh, vertex
#  colours, quantized, the hidden insides out), centred on their foot. THE TREES are normalised to a height of 1 (the scene sizes them); the
#  palm's crown narrowed to one cell (its fronds spanned 1.5); the leaf greens set to the game's (the Nature Kit's teal read cold) — the
#  canopy stays green-dominant (THE SEASONAL PACK's autumn turns it). → assets/jaywalk/trees/ + assets/jaywalk/edge/ (+ CREDITS.md) — fetched
#  PER AREA by the game (js/games/jaywalk/props.js), never the start bundle.
def kit_map(zpath):
    import zipfile
    zf = zipfile.ZipFile(zpath)
    cm = next(n for n in zf.namelist() if n.replace('\\', '/').endswith('GLB format/Textures/colormap.png'))
    return Image.open(io.BytesIO(zf.read(cm))).convert('RGBA')

def embedded_img(j, bn):
    if not j.get('images'): return None
    im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
    return Image.open(io.BytesIO(bn[o:o + bv['byteLength']])).convert('RGBA')

def pack_one(src, out, name, cr, img=None, recolor={}, squash=None, norm_h=None, turn=0):
    j, bn = read_glb(src)
    if img is None: img = embedded_img(j, bn)
    pos, nor, col, idx = flatten_any(j, bn, img, recolor)
    if squash:   # (x/z scaled about the trunk above a height: a crown narrowed) — normals left (a flat-shaded crown reads the same)
        y0, k = squash; lo = min(p[1] for p in pos)
        cx = sum(p[0] for p in pos) / len(pos); cz = sum(p[2] for p in pos) / len(pos)
        pos = [((p[0] - cx) * (k if p[1] - lo > y0 else 1) + cx, p[1], (p[2] - cz) * (k if p[1] - lo > y0 else 1) + cz) for p in pos]
    if turn:
        t = math.radians(turn); c, s_ = math.cos(t), math.sin(t); rot = lambda v: (v[0] * c + v[2] * s_, v[1], -v[0] * s_ + v[2] * c)
        pos = [rot(p) for p in pos]; nor = [rot(n) for n in nor]
    lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
    cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
    sc = (norm_h / (hi[1] - lo[1])) if norm_h else 1
    pos = [((p[0] - cx) * sc, (p[1] - lo[1]) * sc, (p[2] - cz) * sc) for p in pos]
    n0 = len(idx) // 3; idx = seen_only(pos, drop_down(pos, nor, idx))
    used = sorted(set(idx)); rm = {o: k for k, o in enumerate(used)}
    pos = [pos[i] for i in used]; nor = [nor[i] for i in used]; col = [col[i] for i in used]; idx = [rm[i] for i in idx]
    v, t, size = write_glb(os.path.join(out, name + '.glb'), name, pos, nor, col, None, idx, copyright=cr)
    lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
    print(f'  {os.path.basename(out)}/{name:10s} {os.path.getsize(src):7d} → {size:6d} B · {v} verts · {n0} → {t} tris · W {hi[0] - lo[0]:.2f} × D {hi[2] - lo[2]:.2f} × H {hi[1] - lo[1]:.2f}')
    return size

TREE_GREEN = {'thin': 0x5bb04c, 'oak': 0x2f8f44, 'palm': 0x5aae3a}
def trees():
    V = os.path.join(SRC, 'variety'); OUT_T = os.path.join(ROOT, 'assets', 'jaywalk', 'trees'); os.makedirs(OUT_T, exist_ok=True)
    NK = 'Kenney (kenney.nl) — Nature Kit 2.1 — CC0 1.0'
    bark = 0x8a5a36
    total = 0
    total += pack_one(os.path.join(V, 'round2', 'tree_thin.glb'), OUT_T, 'thin', NK, recolor={'leafsGreen': TREE_GREEN['thin'], 'woodBark': bark}, norm_h=1)
    total += pack_one(os.path.join(V, 'round2', 'tree_oak.glb'), OUT_T, 'oak', NK, recolor={'leafsGreen': TREE_GREEN['oak'], 'woodBark': bark}, norm_h=1)
    total += pack_one(os.path.join(V, 'round2', 'tree_palmDetailedTall.glb'), OUT_T, 'palm', NK, recolor={'leafsGreen': TREE_GREEN['palm'], 'woodBark': 0x9a7048}, squash=(0.55, 0.62), norm_h=1)
    total += pack_one(os.path.join(V, 'tree-high.glb'), OUT_T, 'tall', 'Kenney (kenney.nl) — Mini Forest 1.0 — CC0 1.0', img=kit_map(os.path.join(V, 'original', 'kenney_mini-forest_1.0.zip')), norm_h=1)
    open(os.path.join(OUT_T, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n').write(
        '# JAYWALK — THE AREA TREES (VARIETY B2)\n\nRe-packed by `scripts/build-jaywalk-assets.py --only=trees` (one mesh, vertex colours, quantized, normalised to a height of 1; the leaf greens set; the palm\'s crown narrowed) — fetched per area by the game (`js/games/jaywalk/props.js`).\n\n'
        '- `thin.glb` — "tree_thin" from Kenney Nature Kit 2.1 (kenney.nl), CC0 1.0\n- `oak.glb` — "tree_oak" from Kenney Nature Kit 2.1 (kenney.nl), CC0 1.0\n'
        '- `palm.glb` — "tree_palmDetailedTall" from Kenney Nature Kit 2.1 (kenney.nl), CC0 1.0\n- `tall.glb` — "tree-high" from Kenney Mini Forest 1.0 (kenney.nl), CC0 1.0\n\nLicence: CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).\n')
    print(f'  trees: {total} B')

EDGE_SRC = [
    # id, file, kit zip (its colormap) or None, recolor, turn, copyright, credit line
    ('bench', 'bench.glb', 'kenney-mini-skate.zip', {}, 0, 'Kenney (kenney.nl) — Mini Skate 2.0 — CC0 1.0', '"bench" from Kenney Mini Skate 2.0 (kenney.nl), CC0 1.0'),
    ('busstop', 'bus-stop.glb', None, {}, 0, '"Bus Stop" by Zsky (https://poly.pizza/m/OWczicNWhO) — CC BY 3.0', '"Bus Stop" by Zsky — https://poly.pizza/m/OWczicNWhO (CC BY 3.0)'),
    ('sign', 'street-sign.glb', 'kenney_city-kit-roads.zip', {}, 0, 'Kenney (kenney.nl) — City Kit (Roads) 2.2 — CC0 1.0', '"road-sign-street" from Kenney City Kit (Roads) 2.2 (kenney.nl), CC0 1.0'),
    ('trashcan', 'trashcan.glb', None, {}, 0, 'Kenney (kenney.nl) — Furniture Kit 1.0 — CC0 1.0', '"trashcan" from Kenney Furniture Kit 1.0 (kenney.nl), CC0 1.0'),
    ('mailbox', 'mailbox.glb', None, {}, 0, '"Mailbox" by CreativeTrio (https://poly.pizza/m/2olZ0G8iur) — CC0 1.0', '"Mailbox" by CreativeTrio — https://poly.pizza/m/2olZ0G8iur (CC0 1.0)'),
    ('barrel', 'barrel.glb', 'kenney_pirate-kit_2.1.zip', {}, 0, 'Kenney (kenney.nl) — Pirate Kit 2.1 — CC0 1.0', '"barrel" from Kenney Pirate Kit 2.1 (kenney.nl), CC0 1.0'),
    ('buoy', 'buoy-flag.glb', 'kenney_watercraft-kit.zip', {}, 0, 'Kenney (kenney.nl) — Watercraft Kit 2.1 — CC0 1.0', '"buoy-flag" from Kenney Watercraft Kit 2.1 (kenney.nl), CC0 1.0'),
    ('rocks', 'rocks-low.glb', 'kenney_mini-forest_1.0.zip', {}, 0, 'Kenney (kenney.nl) — Mini Forest 1.0 — CC0 1.0', '"rocks-low" from Kenney Mini Forest 1.0 (kenney.nl), CC0 1.0'),
    ('fence', 'fence.glb', 'kenney_city-kit-suburban.zip', {}, 0, 'Kenney (kenney.nl) — City Kit (Suburban) 2.0 — CC0 1.0', '"fence" from Kenney City Kit (Suburban) 2.0 (kenney.nl), CC0 1.0'),
    ('rowboat', 'boat-row-small.glb', 'kenney_watercraft-kit.zip', {}, 0, 'Kenney (kenney.nl) — Watercraft Kit 2.1 — CC0 1.0', '"boat-row-small" from Kenney Watercraft Kit 2.1 (kenney.nl), CC0 1.0'),
]
def edge():
    E = os.path.join(SRC, 'variety', 'edge'); OUT_E = os.path.join(ROOT, 'assets', 'jaywalk', 'edge'); os.makedirs(OUT_E, exist_ok=True)
    md = ['# JAYWALK — THE EDGE DECORATION (VARIETY B2)', '', 'Re-packed by `scripts/build-jaywalk-assets.py --only=edge` (one mesh, vertex colours, quantized, centred on its foot, the hidden insides out) — fetched per area by the game (`js/games/jaywalk/props.js`). The CC BY credit is REQUIRED wherever it ships (the game\'s ☰ → Credits carries it).', '']
    total = 0
    for eid, f, z, recolor, turn, cr, line in EDGE_SRC:
        img = kit_map(os.path.join(E, 'original', z)) if z else None
        total += pack_one(os.path.join(E, f), OUT_E, eid, cr, img=img, recolor=recolor, turn=turn, norm_h=1)
        md.append(f'- `{eid}.glb` — {line}')
    md += ['', 'Licences: Kenney + CreativeTrio — CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) · Zsky — CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Changes: merged into one mesh, colours baked into vertex colours, centred, normalised to a height of 1, quantized, hidden faces removed.', '']
    open(os.path.join(OUT_E, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(md))
    print(f'  edge: {len(EDGE_SRC)} models, {total} B')

# ---- SEASONS 2 — HALLOWEEN: THE SEASONAL PACK (Kenney Graveyard Kit 5.0 + Quaternius "Dead Tree", both CC0 — Grok's delivery halloween folder; the
#   originals only read) → assets/jaywalk/halloween/: pumpkin · jack-o-lantern (its carved inner faces marked in COLOR_0's alpha: the night glow) ·
#   gravestone-a/b/c · bare-tree (normalised to a height of 1). The same re-pack as the rest. The pumpkins' orange is RICHENED (the kit's own
#   swatch is a dusty clay: at phone size, under the night's blue light, it read brown). Fetched ONLY on a Halloween day (js/games/jaywalk/halloween.js).
def halloween():
    H = os.path.join(SRC, 'halloween'); OUT_H = os.path.join(ROOT, 'assets', 'jaywalk', 'halloween'); os.makedirs(OUT_H, exist_ok=True)
    KG = 'Kenney (www.kenney.nl) — Graveyard Kit 5.0 — CC0 1.0'
    total = 0
    for n in ('gravestone-a', 'gravestone-b', 'gravestone-c'): total += pack_one(os.path.join(H, n + '.glb'), OUT_H, n, KG)
    total += pack_one(os.path.join(H, 'polypizza', 'bare-tree.glb'), OUT_H, 'bare-tree', '"Dead Tree" by Quaternius (https://poly.pizza/m/9dGXS7GrWc) — CC0 1.0', norm_h=1)
    for n in ('pumpkin', 'jack-o-lantern'):
        src = os.path.join(H, n + '.glb'); j, bn = read_glb(src)
        pos, nor, col, idx = flatten_any(j, bn, embedded_img(j, bn), {})
        lo = [min(p[k] for p in pos) for k in range(3)]; hi = [max(p[k] for p in pos) for k in range(3)]
        cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2
        pos = [(p[0] - cx, p[1] - lo[1], p[2] - cz) for p in pos]
        gold = [1 if c[0] == 255 and c[2] < 115 else 0 for c in col]
        rich = lambda c: (min(255, round(c[0] * 1.06)), round(c[1] * 0.93), round(c[2] * 0.36)) if c[0] > c[1] > c[2] and c[2] < 100 else c
        col = [c if g else rich(c) for c, g in zip(col, gold)]
        v, t, size = write_glb(os.path.join(OUT_H, n + '.glb'), n, pos, nor, col, gold if any(gold) else None, idx, copyright=KG)
        total += size
        print(f'  halloween/{n:14s} {os.path.getsize(src):7d} → {size:6d} B · {v} verts · {t} tris · {sum(gold)} lit verts')
    open(os.path.join(OUT_H, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n').write(
        '# JAYWALK — THE SEASONAL PACK: Halloween\n\nRe-packed by `scripts/build-jaywalk-assets.py --only=halloween` (one mesh, vertex colours, quantized, centred on its foot; the pumpkins\' orange richened; the bare tree normalised to a height of 1).\n\n'
        '- `pumpkin.glb` · `jack-o-lantern.glb` · `gravestone-a/b/c.glb` — Kenney (www.kenney.nl), Graveyard Kit, CC0\n- `bare-tree.glb` — Dead Tree by Quaternius (https://poly.pizza/m/9dGXS7GrWc), CC0\n\nLicence: CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).\n')
    credits_md()
    print(f'  THE HALLOWEEN PACK: {total} B ({total / 1024:.1f} KB — with its code ≤ 150 KB)')

if __name__ == '__main__':
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    print('JAYWALK — THE FILES IN, from', SRC)
    for name, fn in (('models', models), ('kid', kid), ('landmarks', landmarks), ('flyers', flyers), ('shops', shops), ('skyline', skyline), ('sounds', sounds), ('winter', winter), ('autumn', autumn), ('variety', variety), ('trees', trees), ('edge', edge), ('halloween', halloween)):
        if not ONLY or name in ONLY: fn()
