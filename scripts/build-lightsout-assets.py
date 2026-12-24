#!/usr/bin/env python3
"""LIGHTS OUT P3 — THE PACKER (docs/lightsout.md "THE PACKER"): the owner's delivered models → small game files. Modelled on
scripts/build-jaywalk-assets.py (one mesh, vertex colours, quantized, poses in the file's own buffer). The originals are only READ.

    python -P -E scripts/build-lightsout-assets.py [--out=<folder>] [--only=trooper,walker]

  rigged\\trooper.glb   → models/trooper.glb   Quaternius SWAT (CC0): its 7 flat materials BAKED INTO VERTEX COLOURS (the armour = the PAINT,
                                              COLOR_0's alpha 0 — the view gives it the player's colour); the pistol kept; no texture
  rigged\\walker.glb    → models/walker.glb    Smithy217 "Alien low poly" (CC0 mesh, Meshy rig): decimated, ONE 512 texture
  rigged\\swarmer.glb   → models/swarmer.glb   Meshy Pro (owned): decimated, ONE 512 texture + the emissive glow (256)
  bosses\\models\\brute.glb → models/brute.glb Meshy free plan ("3D model generated with Meshy"): THE FULL DELIVERED MESH (P4 — below), ONE 512
                                              texture + the glow (256); the rig + the clips are ours (P8 — lightsout_brute_rig.py)
  bosses\\models\\overlord.glb → models/overlord.glb  Meshy Pro (owned), NOT rigged: THE FULL DELIVERED MESH (P4), ONE 512 texture + the glow,
                                              the CAPE's sway weight a vertex (`_SWAY` — the view sways it in a vertex shader)
  mothership\\mothership.glb → models/mothership.glb  Quaternius "Pancake" (CC0): its palette texture → vertex colours (the view re-tints)
  level\\scout.glb     → models/scout.glb      Quaternius "Striker" (CC0): the same
  (freefall) kenney_particlePack.zip → fx/burst.webp  4 sprites of Kenney's Particle Pack (CC0) in a 2 × 2 atlas — the death burst

A SKINNED model keeps: the bones its vertices use (a finger / a thumb / an `_End` leaf → its hand / its parent: nothing the game can see at
its size), at most 4 weights a vertex (bytes, summing to 255), and THE POSES — every kept clip SAMPLED: a row a frame, a bone = 2 texels
(the skin transform as a unit quaternion + a translation, half floats; the skin is rigid — checked), each clip followed by one wrap row (a
loop's first frame / a one-shot's last) so a row and the next can always be blended. The clips' in-place speeds (NOTES.md) ride along:
the view scales a clip's rate from its speed (no foot slide). The raw clips (Mixamo's or anyone's) never ship as clips: only these baked
poses do (THE LICENCES). Every number about a clip — its trim, its retime — is in CAST below.

THE DECIMATION: a half-edge collapse under quadric error (Garland-Heckbert) that never crosses a UV seam or a material edge (a corner's
attributes = a WEDGE; a collapse must map every wedge of the vertex it removes onto one of the vertex it keeps), never folds a face, keeps
the mesh manifold, weighs the border + the seams, and charges a collapse for the skin weights it would merge. The kept vertex keeps its
own normal, UV, colour and weights (nothing is interpolated). DETERMINISTIC: re-running gives byte-identical files (the manifest's
sha256 — tests/integration/lightsout-packer.mjs runs it twice).

THE BOSSES ARE NOT DECIMATED (P4 — THE BOSSES' LOOK FIX, the owner: "they look like they're missing pieces"): the two Meshy bosses arrive
CRACKED, not holed — the brute 1,367 open edges in 222 borders, the overlord 1,143 in 213, every one a HAIRLINE SLIT along a seam the
delivery left unwelded (measured: no loop wider than 4 mm on the brute, 2 mm on the overlord — ~1–2 dm² of open area in all). Drawn
double-sided at the delivered density nothing shows through but a one-pixel line in the big close-up. The collapse to 3,200 / 6,000
triangles is what broke them: it cannot cross a border, so 200-odd slits left it the faces between — the overlord's eye folded shut, the
chest + the cape opened into shards. Only ONE of each is ever on screen, so both ship THE FULL DELIVERED MESH (`tris=None`: welded, never
collapsed); the horde's two (the walker, the swarmer) keep their decimation. The slits are NOT capped (half of them branch; a cap would be
~450 sliver faces a model for a line nobody sees at game size): they stay double-sided.
"""
import sys, os, io, json, struct, math, hashlib, heapq, zipfile
import numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = _ilu.module_from_spec(_s); _s.loader.exec_module(art_src)
def _module(name):
    """a module beside this script by its file (`-P`: the script's folder is not on the path)"""
    s = _ilu.spec_from_file_location(name, os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py')); m = _ilu.module_from_spec(s); s.loader.exec_module(m); return m
SRC = art_src.need(ARGS[0]) if ARGS else art_src.source_dir('lightsout', r'C:\Users\benja\Downloads\grok\last-call')
PARTICLES = os.path.join(art_src.source_dir('freefall', r'C:\Users\benja\Downloads\grok\freefall'), 'breakthroughs', 'kenney-particles', 'kenney_particlePack.zip')
OUT = os.path.abspath(OPT['out']) if 'out' in OPT else os.path.join(ROOT, 'assets', 'lightsout')
ONLY = OPT['only'].split(',') if 'only' in OPT else None
OUT_M = os.path.join(OUT, 'models')
os.makedirs(OUT_M, exist_ok=True); os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)

# ---------------------------------------------------------------- THE CAST — every number about a model is here
# flat = FACETED (Quaternius' low-poly: 96–98 % of the delivered corner normals are their face's own, within 18°) → no NORMAL ships, the
#   view shades each face flat from the screen's derivatives (three's `flatShading`); the corners weld by position + colour + skin alone
# fps = the poses' sample rate · tris = the decimation's target (None = as delivered) · tex = the albedo's size (None = vertex colours)
# a clip: (its name in the game, its name in the file, loop, the in-place speed m/s or None, trim [from, to] s or None, the length it is
# RETIMED to (s) or None). 'auto-fall' = the fall alone (the hips' drop, found from the clip) then ≤ 1 s (DEATHS STAY SHORT AND PUNCHY).
# tilt = a clip's HAND-SET CORRECTION: {the clip's game name: (a bone, degrees)} — that bone + everything below it turned UP by the angle
#   about the character's side-to-side axis through the bone's joint, in every frame of the clip (the character faces +z: +z turns to +y)
CAST = {
    'trooper': dict(src='rigged/trooper.glb', fps=20, tris=None, tex=None, flat=True, paint='Swat', credit='Quaternius — "SWAT" (CC0 1.0); Downed + Revive: Mixamo, baked',
                    clips=[('idle', 'Idle_Gun_Pointing', True, None, None, None),
                           ('run', 'Run', True, 3.1, None, None),
                           ('runShoot', 'Run_Shoot', True, 3.08, None, None),
                           ('runBack', 'Run_Back', True, 3.08, None, None),
                           ('runLeft', 'Run_Left', True, 3.08, None, None),
                           ('runRight', 'Run_Right', True, 3.08, None, None),
                           ('downed', 'Downed', False, None, 'auto-settle', None),
                           # (the engine's revive = a teammate beside you for 3 s: the clip is retimed to the same 3 s, so the view
                           #  plays it BY THE REVIVE's PROGRESS — a scrub, never a clock of its own)
                           ('revive', 'Revive', False, None, None, 3.0)]),
    'walker': dict(src='rigged/walker.glb', fps=20, tris=1800, tex=512, credit='Smithy217 — "Alien low poly" (CC0, BlendSwap 66561); rig + Walk / Death: Meshy presets; Attack: Mixamo, baked',
                   clips=[('walk', 'Walk', True, 0.64, None, None),
                          ('attack', 'Attack', False, None, None, None),
                          ('death', 'Death', False, None, 'auto-fall', None)]),
    # THE SWARMER NEVER STANDS UP (the owner, Dec 2): its upright Attack / Hit / Death are NOT packed — the lunge + the collapse are code
    'swarmer': dict(src='rigged/swarmer.glb', fps=30, tris=1600, tex=512, glow=256, credit='Meshy (Ben\'s Pro plan — owned); Run: Mixamo "Running Crawl", baked',
                    clips=[('run', 'Run', True, 2.4, None, None)]),
    # THE BRUTE's OWN RIG (P8, the owner: the model is kept, its rig was the fault): the mesh AS MADE; its bones, its weights, the closed cracks,
    # the normals + every clip are built in code — scripts/lightsout_brute_rig.py
    'brute': dict(src='bosses/models/brute.glb', rig='lightsout_brute_rig', fps=20, tris=None, tex=512, glow=256,
                  credit='3D model generated with Meshy (free plan — the credit is required); its rig + clips: ours, built in code'),
    'overlord': dict(src='bosses/models/overlord.glb', tris=None, tex=512, glow=256, sway=True, credit='Meshy (Ben\'s Pro plan — owned)'),
    'mothership': dict(src='mothership/mothership.glb', tris=None, tex=None, flat=True, credit='Quaternius — "Pancake", Ultimate Spaceships Pack (CC0 1.0)'),
    'scout': dict(src='level/scout.glb', tris=None, tex=None, flat=True, credit='Quaternius — "Striker", Ultimate Spaceships Pack (CC0 1.0)'),
}
# THE SURFACE (P8 — the brute alone: only one or two are ever on screen, and it must read as brute-beauty.png): its pictures re-baked for the mesh that ships —
# the albedo's size + quality · the bent normal's size (two channels side by side in ONE grey picture: a WebP halves its colours, never its brightness) · the roughness
SURFACE = {'brute': dict(tex=768, texQ=64, nrm=512, nrmQ=52, rough=256, roughQ=60)}
FINGER = ('thumb', 'index', 'middle', 'ring', 'pinky')
DEATH_MAX = 1.0          # s — DEATHS STAY SHORT AND PUNCHY (the owner): a death clip is the fall alone, at most this long
WEIGHT_PEN = 0.02        # the decimation's charge for merging two different skins (× the weights' L1 gap × the edge's length²)
SEAM_W = 1.0             # the quadric weight of a UV seam / a material edge (× its length²)
BORDER_W = 10.0          # … of an open border

N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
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


def image_of(j, bn, tex_index):
    img = j['images'][j['textures'][tex_index]['source']]; bv = j['bufferViews'][img['bufferView']]
    o = bv.get('byteOffset', 0)
    return Image.open(io.BytesIO(bn[o:o + bv['byteLength']])).convert('RGB')


# ---------------------------------------------------------------- transforms
def qmat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def trs(t, r, s):
    M = np.eye(4); M[:3, :3] = qmat(r) * np.asarray(s)[None, :]; M[:3, 3] = t; return M


def mat_quat(R):
    """a rotation matrix → (x, y, z, w), w ≥ 0 (Shepperd — deterministic)"""
    tr = R[0, 0] + R[1, 1] + R[2, 2]
    if tr > 0:
        s = math.sqrt(tr + 1.0) * 2; w = 0.25 * s; x = (R[2, 1] - R[1, 2]) / s; y = (R[0, 2] - R[2, 0]) / s; z = (R[1, 0] - R[0, 1]) / s
    elif R[0, 0] > R[1, 1] and R[0, 0] > R[2, 2]:
        s = math.sqrt(1.0 + R[0, 0] - R[1, 1] - R[2, 2]) * 2; w = (R[2, 1] - R[1, 2]) / s; x = 0.25 * s; y = (R[0, 1] + R[1, 0]) / s; z = (R[0, 2] + R[2, 0]) / s
    elif R[1, 1] > R[2, 2]:
        s = math.sqrt(1.0 + R[1, 1] - R[0, 0] - R[2, 2]) * 2; w = (R[0, 2] - R[2, 0]) / s; x = (R[0, 1] + R[1, 0]) / s; y = 0.25 * s; z = (R[1, 2] + R[2, 1]) / s
    else:
        s = math.sqrt(1.0 + R[2, 2] - R[0, 0] - R[1, 1]) * 2; w = (R[1, 0] - R[0, 1]) / s; x = (R[0, 2] + R[2, 0]) / s; y = (R[1, 2] + R[2, 1]) / s; z = 0.25 * s
    q = np.array([x, y, z, w]); q /= np.linalg.norm(q)
    return q if q[3] >= 0 else -q


def slerp(a, b, t):
    d = float(np.dot(a, b))
    if d < 0: b = -b; d = -d
    if d > 0.9995: q = a + (b - a) * t; return q / np.linalg.norm(q)
    th = math.acos(d); s = math.sin(th)
    return (math.sin((1 - t) * th) * a + math.sin(t * th) * b) / s


class Rig:
    """the node tree + one animation's sampler"""
    def __init__(self, j, bn):
        self.j, self.bn, self.nodes = j, bn, j['nodes']
        self.parent = {}
        for i, n in enumerate(self.nodes):
            for c in n.get('children', []): self.parent[c] = i
        self.rest = [(np.array(n.get('translation', [0, 0, 0]), float), np.array(n.get('rotation', [0, 0, 0, 1]), float), np.array(n.get('scale', [1, 1, 1]), float)) for n in self.nodes]
        for n in self.nodes: assert 'matrix' not in n, 'a node matrix: not in these files'
        self.order = []   # parents before children
        seen = set()
        def visit(i):
            if i in seen: return
            if i in self.parent: visit(self.parent[i])
            seen.add(i); self.order.append(i)
        for i in range(len(self.nodes)): visit(i)

    def anim(self, name):
        for a in self.j.get('animations', []):
            if a['name'] == name: return a
        raise SystemExit(f'no clip "{name}"')

    def length(self, a):
        return max(float(acc(self.j, self.bn, s['input']).max()) for s in a['samplers'])

    def channels(self, a):
        out = []
        for c in a['channels']:
            s = a['samplers'][c['sampler']]
            out.append((c['target']['node'], c['target']['path'], acc(self.j, self.bn, s['input'])[:, 0].astype(np.float64), acc(self.j, self.bn, s['output']).astype(np.float64), s.get('interpolation', 'LINEAR')))
        return out

    def world_at(self, chans, t):
        loc = [list(r) for r in self.rest]
        for node, path, ti, out, interp in chans:
            assert interp in ('LINEAR', 'STEP'), interp
            k = int(np.searchsorted(ti, t, side='right')) - 1
            if k < 0: v = out[0]
            elif k >= len(ti) - 1: v = out[-1]
            elif interp == 'STEP': v = out[k]
            else:
                f = (t - ti[k]) / (ti[k + 1] - ti[k])
                v = slerp(out[k], out[k + 1], f) if path == 'rotation' else out[k] + (out[k + 1] - out[k]) * f
            loc[node][{'translation': 0, 'rotation': 1, 'scale': 2}[path]] = np.array(v, float)
        W = [None] * len(self.nodes)
        for i in self.order:
            L = trs(*loc[i])
            W[i] = W[self.parent[i]] @ L if i in self.parent else L
        return W


# ---------------------------------------------------------------- the mesh in: one list of corners (wedges) + faces
def load_mesh(j, bn, spec):
    """every primitive of every mesh node → P (verts × 3), Nn, UV or None, COL (rgb 0..1) or None, PAINT (0/1), JOINTS (verts × 4), WEIGHTS, faces"""
    P, Nn, UV, COL, PAINT, JO, WE, F = [], [], [], [], [], [], [], []
    textured = None
    base = 0
    for ni, n in enumerate(j['nodes']):
        if 'mesh' not in n: continue
        for pr in j['meshes'][n['mesh']]['primitives']:
            at = pr['attributes']; p = acc(j, bn, at['POSITION']).astype(np.float64); cnt = len(p)
            if 'skin' not in n:   # (an unskinned node: its own transform applies — none in these files moves)
                t, r, s = j['nodes'][ni].get('translation', [0, 0, 0]), j['nodes'][ni].get('rotation', [0, 0, 0, 1]), j['nodes'][ni].get('scale', [1, 1, 1])
                assert t == [0, 0, 0] and r == [0, 0, 0, 1] and s == [1, 1, 1], 'an unskinned node with a transform'
            P.append(p); Nn.append(acc(j, bn, at['NORMAL']).astype(np.float64))
            mat = j['materials'][pr['material']]
            has_tex = 'baseColorTexture' in mat.get('pbrMetallicRoughness', {})
            textured = has_tex if textured is None else textured
            assert textured == has_tex, 'mixed textured + flat primitives'
            UV.append(acc(j, bn, at['TEXCOORD_0']).astype(np.float64) if 'TEXCOORD_0' in at else np.zeros((cnt, 2)))
            c = mat.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1, 1, 1, 1])
            COL.append(np.tile(np.array(c[:3], float), (cnt, 1)))
            PAINT.append(np.full(cnt, 1 if spec.get('paint') and mat.get('name') == spec['paint'] else 0, np.int64))
            if 'JOINTS_0' in at:
                JO.append(acc(j, bn, at['JOINTS_0']).astype(np.int64)); WE.append(acc(j, bn, at['WEIGHTS_0']).astype(np.float64))
            else:
                JO.append(np.zeros((cnt, 4), np.int64)); WE.append(np.zeros((cnt, 4)))
            idx = acc(j, bn, pr['indices'])[:, 0].astype(np.int64) if 'indices' in pr else np.arange(cnt)
            F.append(idx.reshape(-1, 3) + base); base += cnt
    return dict(P=np.vstack(P), N=np.vstack(Nn), UV=np.vstack(UV) if textured else None, COL=None if textured else np.vstack(COL),
                PAINT=np.concatenate(PAINT), J=np.vstack(JO), W=np.vstack(WE), F=np.vstack(F), textured=bool(textured))


def lin_to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055)


def palette_colours(j, bn, M):
    """a Quaternius palette texture → a colour a corner (each face sits on one swatch: sampled at the corner's UV, as JAYWALK's Kenney models)"""
    img = image_of(j, bn, j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'])
    A = np.asarray(img, dtype=np.float64) / 255.0; H, W = A.shape[:2]
    uv = M['UV']
    x = np.clip((uv[:, 0] * W).astype(np.int64), 0, W - 1); y = np.clip((uv[:, 1] * H).astype(np.int64), 0, H - 1)
    # the face's swatch = the colour at the face's centroid UV (a corner on a swatch's edge must not pick its neighbour)
    F = M['F']; cu = uv[F].mean(axis=1)
    fx = np.clip((cu[:, 0] * W).astype(np.int64), 0, W - 1); fy = np.clip((cu[:, 1] * H).astype(np.int64), 0, H - 1)
    fc = A[fy, fx, :3]
    return fc, img.size   # (sRGB 0..1, a face)


# ---------------------------------------------------------------- the bones a vertex may follow
def reduce_bones(j, M):
    """finger / thumb / leaf bones → their nearest kept ancestor; → the used joints (in skin order), the new 4 indices + uint8 weights"""
    skin = j['skins'][0]; joints = skin['joints']; names = [j['nodes'][k].get('name', '') for k in joints]
    parent = {}
    for i, n in enumerate(j['nodes']):
        for c in n.get('children', []): parent[c] = i
    jpos = {nd: k for k, nd in enumerate(joints)}
    def dropped(k):
        nm = names[k].lower()
        return any(f in nm for f in FINGER) or nm.endswith('_end')
    target = []
    for k in range(len(joints)):
        t = k
        while dropped(t):
            p = parent.get(joints[t]); assert p in jpos, f'{names[t]}: no joint above it'
            t = jpos[p]
        target.append(t)
    J, W = M['J'], M['W']
    nv = len(J); acc_w = [dict() for _ in range(nv)]
    for v in range(nv):
        for c in range(4):
            if W[v, c] > 0: t = target[J[v, c]]; acc_w[v][t] = acc_w[v].get(t, 0.0) + W[v, c]
    used = sorted({t for d in acc_w for t in d})
    remap = {t: i for i, t in enumerate(used)}
    J2 = np.zeros((nv, 4), np.int64); W2 = np.zeros((nv, 4), np.int64)
    for v in range(nv):
        items = sorted(acc_w[v].items(), key=lambda kv: (-kv[1], kv[0]))[:4]
        tot = sum(w for _, w in items) or 1.0
        q = [int(round(w / tot * 255)) for _, w in items]
        q[0] += 255 - sum(q)
        for c, ((t, _), w) in enumerate(zip(items, q)):
            J2[v, c] = remap[t]; W2[v, c] = w
    return [joints[t] for t in used], [names[t] for t in used], J2, W2, skin


def tilt_up(rig, W, node, deg):
    """a clip's hand-set correction: `node` + every node below it turned `deg` UP about the side-to-side axis (x) through the node's own
    joint — the world matrices of one frame in, a new list out (the character faces +z: a barrel along +z rises towards +y)"""
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    p = W[node][:3, 3]
    R = np.eye(4); R[:3, :3] = np.array([[1, 0, 0], [0, c, s], [0, -s, c]])
    T0 = np.eye(4); T0[:3, 3] = -p; T1 = np.eye(4); T1[:3, 3] = p
    X = T1 @ R @ T0
    out = list(W)
    for i in rig.order:   # (parents first: a node is below `node` when it is `node` or its parent is below it)
        k, below = i, False
        while True:
            if k == node: below = True; break
            if k not in rig.parent: break
            k = rig.parent[k]
        if below: out[i] = X @ W[i]
    return out


def sample_clips(j, bn, spec, used_joints, skin):
    """THE POSES: every kept clip → rows (frames + 1 wrap row) × bones × (quat 4 + translation 3 + pad 1), float64; + the clip table"""
    rig = Rig(j, bn)
    IBM = acc(j, bn, skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
    jidx = {nd: k for k, nd in enumerate(skin['joints'])}
    hips = next((nd for nd in skin['joints'] if j['nodes'][nd].get('name', '').lower().endswith(('hips', 'body'))), skin['joints'][0])
    rows, table, report = [], {}, []
    fps = spec['fps']
    names = {j['nodes'][i].get('name', ''): i for i in range(len(j['nodes']))}
    for gname, fname, loop, speed, trim, retime in spec['clips']:
        a = rig.anim(fname); L = rig.length(a); ch = rig.channels(a)
        t0, t1 = 0.0, L
        if trim in ('auto-fall', 'auto-settle'):
            ts = np.linspace(0, L, int(L * 60) + 1)
            hy = np.array([rig.world_at(ch, t)[hips][1, 3] for t in ts])
            hi, lo = hy[0], hy.min()
            drop = hi - lo
            if trim == 'auto-fall':
                start = ts[np.argmax(hy < hi - 0.08 * drop)]
                end = ts[np.argmax(hy < lo + 0.04 * drop)]
                t0, t1 = max(0.0, start - 0.12), min(L, end + 0.1)
            else:   # the body is down: the rest of the clip is a hold
                end = ts[np.argmax(hy < lo + 0.03 * drop)]
                t0, t1 = 0.0, min(L, end + 0.25)
        elif trim: t0, t1 = trim
        src_len = t1 - t0
        out_len = retime if retime else (min(src_len, DEATH_MAX) if trim == 'auto-fall' else src_len)
        frames = max(2, int(round(out_len * fps)) + (0 if loop else 1))   # a loop's last frame IS its first: the wrap row repeats it
        start_row = len(rows)
        prevq = None
        for f in range(frames + 1):
            if loop: tt = t0 + (f % frames) / frames * src_len
            else: tt = t0 + min(f, frames - 1) / (frames - 1) * src_len
            W = rig.world_at(ch, tt)
            if gname in spec.get('tilt', {}): W = tilt_up(rig, W, names[spec['tilt'][gname][0]], spec['tilt'][gname][1])
            row = []
            for b, nd in enumerate(used_joints):
                S = W[nd] @ IBM[jidx[nd]]
                R = S[:3, :3]
                dev = np.abs(R.T @ R - np.eye(3)).max()
                assert dev < 2e-3, f'{gname}: the skin is not rigid ({dev:.4f}) — the packer stores quaternions'
                q = mat_quat(R)
                if prevq is not None and np.dot(q, prevq[b]) < 0: q = -q
                row.append((q, S[:3, 3]))
            prevq = [r[0] for r in row]
            rows.append(row)
        table[gname] = dict(row=start_row, frames=frames, len=round(out_len, 4), loop=loop, **({'speed': speed} if speed else {}))
        report.append(f'{gname} ← "{fname}" {L:.2f} s' + (f' · trim {t0:.2f}–{t1:.2f}' if (t0, t1) != (0.0, L) else '') + (f' · retimed → {out_len:.2f} s' if abs(out_len - src_len) > 1e-6 else '') + f' · {frames} frames @ {fps}' + (f' · {speed} m/s' if speed else '')
                      + (f' · {spec["tilt"][gname][0].split(":")[-1]} + what it carries turned {spec["tilt"][gname][1]:g}° UP' if gname in spec.get('tilt', {}) else ''))
    return rows, table, report


# ---------------------------------------------------------------- THE DECIMATION (half-edge collapse, quadric error, seams kept)
def decimate(M, target, weights_of=None):
    P0, F0 = M['P'], M['F']
    # positions welded (a seam's corners share one position)
    key = np.round(P0, 6)
    uniq, pos_of = np.unique(key, axis=0, return_inverse=True)
    pos_of = pos_of.reshape(-1)
    # each position's coordinates = the first corner's (exact, deterministic)
    first = np.full(len(uniq), -1, np.int64)
    for v in range(len(P0)):
        if first[pos_of[v]] < 0: first[pos_of[v]] = v
    X = P0[first].copy()
    # a corner's WEDGE = its attributes (uv / colour+paint / normal) at its position
    def attr_key(v):
        k = [round(float(x), 4) for x in M['N'][v]]
        if M['UV'] is not None: k += [round(float(x), 5) for x in M['UV'][v]]
        if M['COL'] is not None: k += [round(float(x), 4) for x in M['COL'][v]] + [int(M['PAINT'][v])]
        return (int(pos_of[v]), tuple(k))
    wid, wedge_rep = {}, []
    corner_w = np.zeros(len(P0), np.int64)
    for v in range(len(P0)):
        k = attr_key(v)
        if k not in wid: wid[k] = len(wedge_rep); wedge_rep.append(v)
        corner_w[v] = wid[k]
    wpos = np.array([pos_of[v] for v in wedge_rep], np.int64)
    faces = []   # [p0, p1, p2, w0, w1, w2]
    for f in F0:
        p = [int(pos_of[c]) for c in f]
        if p[0] == p[1] or p[1] == p[2] or p[0] == p[2]: continue
        faces.append([p[0], p[1], p[2], int(corner_w[f[0]]), int(corner_w[f[1]]), int(corner_w[f[2]])])
    nf = len(faces); alive = [True] * nf
    pf = [set() for _ in range(len(X))]
    for fi, f in enumerate(faces):
        for c in range(3): pf[f[c]].add(fi)
    # skin per position (seam corners carry the same weights) → a dense row for the merge charge
    SK = None
    if weights_of is not None:
        J, W = weights_of; nb = int(J.max()) + 1
        SK = np.zeros((len(X), nb))
        for p_ in range(len(X)):
            v = first[p_]
            for c in range(4): SK[p_, J[v, c]] += W[v, c] / 255.0
    # quadrics
    Q = np.zeros((len(X), 4, 4))
    def plane_q(a, b, c):
        n = np.cross(X[b] - X[a], X[c] - X[a]); ar = np.linalg.norm(n)
        if ar < 1e-14: return None, 0.0
        n = n / ar; d = -float(np.dot(n, X[a])); p = np.array([n[0], n[1], n[2], d])
        return np.outer(p, p), ar / 2
    for f in faces:
        K, ar = plane_q(f[0], f[1], f[2])
        if K is None: continue
        for c in range(3): Q[f[c]] += K * ar
    # border + seam edges: a plane through the edge, perpendicular to its face
    edge_faces = {}
    for fi, f in enumerate(faces):
        for c in range(3):
            a, b = f[c], f[(c + 1) % 3]; e = (min(a, b), max(a, b))
            edge_faces.setdefault(e, []).append((fi, c))
    for e in sorted(edge_faces):
        lst = edge_faces[e]
        seam = False
        if len(lst) == 2:
            (f1, c1), (f2, c2) = lst
            w1 = {faces[f1][c1]: faces[f1][3 + c1], faces[f1][(c1 + 1) % 3]: faces[f1][3 + (c1 + 1) % 3]}
            w2 = {faces[f2][c2]: faces[f2][3 + c2], faces[f2][(c2 + 1) % 3]: faces[f2][3 + (c2 + 1) % 3]}
            seam = w1 != w2
        if len(lst) == 1 or seam:
            fi, c = lst[0]; f = faces[fi]
            a, b, o = f[c], f[(c + 1) % 3], f[(c + 2) % 3]
            fn = np.cross(X[b] - X[a], X[o] - X[a]); ln = np.linalg.norm(fn)
            if ln < 1e-14: continue
            ed = X[b] - X[a]; el = np.linalg.norm(ed)
            if el < 1e-14: continue
            n = np.cross(ed, fn / ln); n /= np.linalg.norm(n); d = -float(np.dot(n, X[a]))
            p = np.array([n[0], n[1], n[2], d]); K = np.outer(p, p) * (BORDER_W if len(lst) == 1 else SEAM_W) * el * el
            Q[a] += K; Q[b] += K
    nbr = [set() for _ in range(len(X))]
    for f in faces:
        for c in range(3): nbr[f[c]].update((f[(c + 1) % 3], f[(c + 2) % 3]))
    ver = [0] * len(X); dead = [False] * len(X)

    def cost(u, v):
        x = np.array([X[v][0], X[v][1], X[v][2], 1.0])
        c = float(x @ (Q[u] + Q[v]) @ x)
        if SK is not None:
            l2 = float(np.sum((X[u] - X[v]) ** 2))
            c += WEIGHT_PEN * float(np.abs(SK[u] - SK[v]).sum()) * l2
        return max(c, 0.0)

    heap = []
    def push(u):
        ver[u] += 1
        for v in sorted(nbr[u]):
            heapq.heappush(heap, (cost(u, v), u, v, ver[u], ver[v]))
            heapq.heappush(heap, (cost(v, u), v, u, ver[v], ver[u]))
    for u in range(len(X)): ver[u] = 0
    for u in range(len(X)):
        for v in sorted(nbr[u]):
            if u < v:
                heapq.heappush(heap, (cost(u, v), u, v, 0, 0)); heapq.heappush(heap, (cost(v, u), v, u, 0, 0))

    # the silhouette's six extremes never move (the overlord's crown lost 7 cm without it: its tip is one vertex)
    keep = {int(np.argmax(X[:, k])) for k in range(3)} | {int(np.argmin(X[:, k])) for k in range(3)}

    def try_collapse(u, v):
        """u → v (u goes away). None = refused, else the new wedge map"""
        if u in keep: return None
        fu = pf[u]; shared = [fi for fi in fu if v in faces[fi][:3]]
        if not shared or len(shared) > 2: return None
        # the link condition: the common neighbours are exactly the shared faces' third corners
        third = {next(x for x in faces[fi][:3] if x != u and x != v) for fi in shared}
        if (nbr[u] & nbr[v]) != third: return None
        # every wedge of u must map onto ONE wedge of v (never across a seam)
        m = {}
        for fi in shared:
            f = faces[fi]; cu = f[:3].index(u); cv = f[:3].index(v)
            wu, wv = f[3 + cu], f[3 + cv]
            if wu in m and m[wu] != wv: return None
            m[wu] = wv
        for fi in fu:
            if fi in shared: continue
            f = faces[fi]; cu = f[:3].index(u)
            if f[3 + cu] not in m: return None
            # no fold: the face's normal keeps its side
            a, b, c = [X[x] for x in f[:3]]
            n0 = np.cross(b - a, c - a)
            pts = [X[v] if x == u else X[x] for x in f[:3]]
            n1 = np.cross(pts[1] - pts[0], pts[2] - pts[0])
            l0, l1 = np.linalg.norm(n0), np.linalg.norm(n1)
            if l1 < 1e-12: return None
            if l0 > 1e-12 and np.dot(n0, n1) / (l0 * l1) < 0.25: return None
        return m

    live = nf
    while live > target and heap:
        c, u, v, vu, vv = heapq.heappop(heap)
        if dead[u] or dead[v] or vu != ver[u] or vv != ver[v]: continue
        m = try_collapse(u, v)
        if m is None: continue
        for fi in sorted(pf[u]):
            f = faces[fi]
            if v in f[:3]:
                alive[fi] = False; live -= 1
                for x in f[:3]:
                    if x != u: pf[x].discard(fi)
            else:
                cu = f[:3].index(u); f[cu] = v; f[3 + cu] = m[f[3 + cu]]; pf[v].add(fi)
        pf[u] = set()
        for x in nbr[u]:
            nbr[x].discard(u)
            if x != v: nbr[x].add(v); nbr[v].add(x)
        nbr[v].discard(u); nbr[u] = set(); dead[u] = True
        Q[v] += Q[u]
        push(v)
    out_f = [f for fi, f in enumerate(faces) if alive[fi]]
    # the kept wedges → new vertices (each keeps its own representative corner's attributes)
    used, newf = {}, []
    for f in out_f:
        tri = []
        for c in range(3):
            w = f[3 + c]
            if w not in used: used[w] = len(used)
            tri.append(used[w])
        newf.append(tri)
    rep = np.zeros(len(used), np.int64)
    for w, k in used.items(): rep[k] = wedge_rep[w]
    out = {k: (val[rep] if isinstance(val, np.ndarray) and k != 'F' and len(val) == len(P0) else val) for k, val in M.items()}
    out['P'] = X[wpos[np.array(sorted(used, key=lambda w: used[w]))]]
    out['F'] = np.array(newf, np.int64)
    return out


def weld(M):
    """identical corners → one (the decimation-free models: their exporter split every corner a face)"""
    keys = {}
    rep, remap = [], np.zeros(len(M['P']), np.int64)
    for v in range(len(M['P'])):
        k = (tuple(np.round(M['P'][v], 6)), tuple(np.round(M['N'][v], 4)),
             tuple(np.round(M['UV'][v], 5)) if M['UV'] is not None else (), tuple(np.round(M['COL'][v], 4)) if M['COL'] is not None else (),
             int(M['PAINT'][v]), tuple(M['J'][v]), tuple(M['W'][v]), int(M['PART'][v]) if 'PART' in M else 0)
        if k not in keys: keys[k] = len(rep); rep.append(v)
        remap[v] = keys[k]
    rep = np.array(rep, np.int64)
    out = {k: (val[rep] if isinstance(val, np.ndarray) and k != 'F' and len(val) == len(M['P']) else val) for k, val in M.items()}
    out['F'] = remap[M['F']]
    return out


# ---------------------------------------------------------------- the file out
class GlbOut:
    def __init__(self):
        self.bin = bytearray(); self.views = []; self.accs = []
    def view(self, data, target=None, stride=None):
        while len(self.bin) % 4: self.bin.append(0)
        v = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data)}
        if target: v['target'] = target
        if stride: v['byteStride'] = stride
        self.bin += data; self.views.append(v); return len(self.views) - 1
    def acc(self, view, ctype, count, typ, normalized=False, mn=None, mx=None, off=0):
        a = {'bufferView': view, 'componentType': ctype, 'count': count, 'type': typ}
        if off: a['byteOffset'] = off
        if normalized: a['normalized'] = True
        if mn is not None: a['min'] = mn; a['max'] = mx
        self.accs.append(a); return len(self.accs) - 1


def f4(x): return float(f'{x:.6g}')


def write_model(path, name, M, spec, extras, tex=None, glow=None, sway=None, part=None, more=()):
    g = GlbOut()
    P = M['P']; nv = len(P)
    ext = float(np.abs(P).max()) or 1.0
    s = ext / 32767.0
    q = np.clip(np.round(P / s), -32767, 32767).astype(np.int16)
    pos = np.zeros((nv, 4), np.int16); pos[:, :3] = q
    attrs = {}
    attrs['POSITION'] = g.acc(g.view(pos.tobytes(), 34962, 8), 5122, nv, 'VEC3', mn=[int(x) for x in q.min(0)], mx=[int(x) for x in q.max(0)])
    sway_done = False
    if not spec.get('flat'):
        Nn = M['N'] / np.maximum(np.linalg.norm(M['N'], axis=1, keepdims=True), 1e-12)
        nq = np.zeros((nv, 4), np.int8); nq[:, :3] = np.clip(np.round(Nn * 127), -127, 127)
        nview = nq.view(np.uint8)
        if sway is not None: nview[:, 3] = np.clip(np.round(sway * 255), 0, 255)   # (P4: the sway rides in the normal's 4th — spare — byte: 4 bytes a vertex saved)
        if part is not None: nview[:, 3] = part   # (P8: a vertex's RIGID PART — 0 = a soft joint — rides in the same spare byte: the test's, no byte more)
        nv_ = g.view(nview.tobytes(), 34962, 4)
        attrs['NORMAL'] = g.acc(nv_, 5120, nv, 'VEC3', normalized=True)
        if sway is not None: attrs['_SWAY'] = g.acc(nv_, 5121, nv, 'SCALAR', normalized=True, off=3); sway_done = True
        if part is not None: attrs['_PART'] = g.acc(nv_, 5121, nv, 'SCALAR', off=3)
    if M['UV'] is not None:
        uv = np.clip(np.round(M['UV'] * 65535), 0, 65535).astype(np.uint16)
        attrs['TEXCOORD_0'] = g.acc(g.view(uv.tobytes(), 34962, 4), 5123, nv, 'VEC2', normalized=True)
    if M['COL'] is not None:
        c = np.zeros((nv, 4), np.uint8); c[:, :3] = np.clip(np.round(M['COL'] * 255), 0, 255); c[:, 3] = np.where(M['PAINT'] > 0, 0, 255)
        attrs['COLOR_0'] = g.acc(g.view(c.tobytes(), 34962, 4), 5121, nv, 'VEC4', normalized=True)
    if extras.get('bones'):
        attrs['JOINTS_0'] = g.acc(g.view(M['J'].astype(np.uint8).tobytes(), 34962, 4), 5121, nv, 'VEC4')
        attrs['WEIGHTS_0'] = g.acc(g.view(M['W'].astype(np.uint8).tobytes(), 34962, 4), 5121, nv, 'VEC4', normalized=True)
    if sway is not None and not sway_done:
        sw = np.zeros((nv, 4), np.uint8); sw[:, 0] = np.clip(np.round(sway * 255), 0, 255)
        attrs['_SWAY'] = g.acc(g.view(sw.tobytes(), 34962, 4), 5121, nv, 'SCALAR', normalized=True)
    F = M['F'].astype(np.uint16 if nv < 65536 else np.uint32)
    ind = g.acc(g.view(F.reshape(-1).tobytes(), 34963), 5123 if nv < 65536 else 5125, F.size, 'SCALAR')
    j = {'asset': {'version': '2.0', 'generator': 'NEON SPEAKEASY scripts/build-lightsout-assets.py', 'copyright': spec['credit']},
         'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
         'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': name, 'mesh': 0, 'scale': [f4(s)] * 3}],
         'meshes': [{'name': name, 'primitives': [{'attributes': attrs, 'indices': ind, 'material': 0}]}],
         'materials': [{'name': name, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 0.6}}]}
    if tex is not None:
        imgs = [{'bufferView': g.view(tex), 'mimeType': 'image/webp'}]
        if glow is not None: imgs.append({'bufferView': g.view(glow), 'mimeType': 'image/webp'})
        j['images'] = imgs   # (WebP inside a GLB: our own reader decodes it — EXT_texture_webp is not claimed; no stock viewer is the target)
        extras['tex'] = 0
        if glow is not None: extras['glow'] = 1
        for key, data in more: extras[key] = len(imgs); imgs.append({'bufferView': g.view(data), 'mimeType': 'image/webp'})
    if 'poses' in extras:
        data = extras.pop('poses')
        extras['pose'] = {'bufferView': g.view(data), 'w': extras['bones'] * 2, 'h': extras['rows'], 'type': 'rgba16f'}
    j['extras'] = {'lo': extras}
    j['accessors'] = g.accs; j['bufferViews'] = g.views; j['buffers'] = [{'byteLength': len(g.bin)}]
    js = json.dumps(j, separators=(',', ':'), sort_keys=True).encode()
    while len(js) % 4: js += b' '
    while len(g.bin) % 4: g.bin.append(0)
    total = 12 + 8 + len(js) + 8 + len(g.bin)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total)); f.write(struct.pack('<I4s', len(js), b'JSON')); f.write(js)
        f.write(struct.pack('<I4s', len(g.bin), b'BIN\x00')); f.write(bytes(g.bin))


def webp(img, quality, lossless=False):
    b = io.BytesIO()
    img.save(b, 'WEBP', quality=quality, method=6, lossless=lossless, exact=False)
    return b.getvalue()


def order_mesh(M):
    """vertices renumbered by first use in the face list (stable — the same input, the same file)"""
    newid, order = {}, []
    F = M['F']
    for f in F:
        for v in f:
            v = int(v)
            if v not in newid: newid[v] = len(order); order.append(v)
    order = np.array(order, np.int64)
    out = {k: (val[order] if isinstance(val, np.ndarray) and k != 'F' and len(val) == len(M['P']) else val) for k, val in M.items()}
    remap = np.zeros(len(M['P']), np.int64); remap[order] = np.arange(len(order))
    out['F'] = remap[F]
    return out


# ---------------------------------------------------------------- THE BRUTE's SURFACE (P8): its pictures RE-BAKED for the mesh that ships
def uv_islands(M):
    """the UV charts: faces that share a corner (same place, same UV) → (a corner's UV-vertex, a face's chart)"""
    _, uvv = np.unique(np.round(np.hstack([M['P'], M['UV']]), 5), axis=0, return_inverse=True); uvv = uvv.reshape(-1)
    n = int(uvv.max()) + 1; root = np.arange(n); F = uvv[M['F']]
    while True:   # (min-label flooding: no order, no dice)
        r = root[F].min(1); new = root.copy()
        for k in range(3): np.minimum.at(new, F[:, k], r)
        if (new == root).all(): break
        root = new
    _, chart = np.unique(root[F[:, 0]], return_inverse=True)
    return uvv, chart.reshape(-1)


def inset_uv(M, uvv, texel):
    """every chart drawn in by ¾ of a texel along its rim: neighbours in the atlas never bleed into each other (they touch as delivered: a dark line down every seam of the pale face)"""
    F = uvv[M['F']]; n = int(uvv.max()) + 1; uv = np.zeros((n, 2)); uv[uvv] = M['UV']
    e0 = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); opp = np.concatenate([F[:, 2], F[:, 0], F[:, 1]])
    key = np.sort(e0, 1) @ np.array([n, 1]); _, inv, cnt = np.unique(key, return_inverse=True, return_counts=True); rim = cnt[inv.reshape(-1)] == 1
    a, b, c = uv[e0[rim, 0]], uv[e0[rim, 1]], uv[opp[rim]]
    d = b - a; nrm = np.stack([-d[:, 1], d[:, 0]], 1); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
    h = ((c - a) * nrm).sum(1); nrm *= np.where(h < 0, -1, 1)[:, None]   # (inwards)
    acc_n = np.zeros((n, 2)); k = np.zeros(n)
    for q in (0, 1): np.add.at(acc_n, e0[rim, q], nrm); np.add.at(k, e0[rim, q], 1)
    ln = np.linalg.norm(acc_n, axis=1); mv = np.where((ln > 0.2)[:, None], acc_n / np.maximum(ln, 1e-9)[:, None], 0) * np.minimum(1.4, np.maximum(k, 1) / np.maximum(ln, 0.3))[:, None] * texel * 0.75
    def area(u): t = u[F]; return (t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])
    A0 = area(uv); s = np.ones(n)
    for _ in range(24):   # (a sliver never folds: its corners move less)
        bad = (area(uv + mv * s[:, None]) * np.sign(A0) < 0.3 * np.abs(A0)) & (np.abs(A0) > 1e-12)
        if not bad.any(): break
        s[np.unique(F[bad])] *= 0.6
    out = uv + mv * s[:, None]
    return np.clip(out[uvv], 0, 1)


def raster(uv, F, S):
    """the UV triangles on an S × S grid → (the face at a sample, −1 = none; its two barycentrics)"""
    fid = np.full((S, S), -1, np.int32); b1 = np.zeros((S, S), np.float32); b2 = np.zeros((S, S), np.float32)
    T = uv[F] * S - 0.5
    for f in range(len(F)):
        (x0, y0), (x1, y1), (x2, y2) = T[f]; det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(det) < 1e-9: continue
        xa, xb = max(0, math.ceil(min(x0, x1, x2))), min(S - 1, math.floor(max(x0, x1, x2))); ya, yb = max(0, math.ceil(min(y0, y1, y2))), min(S - 1, math.floor(max(y0, y1, y2)))
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) - x0, np.arange(ya, yb + 1) - y0)
        u = (X * (y2 - y0) - (x2 - x0) * Y) / det; v = ((x1 - x0) * Y - X * (y1 - y0)) / det
        m = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6)
        s = np.s_[ya:yb + 1, xa:xb + 1]; fid[s][m] = f; b1[s][m] = u[m]; b2[s][m] = v[m]
    return fid, b1, b2


def sample(A, uv):
    H, W = A.shape[:2]; x = np.clip(uv[:, 0] * W - 0.5, 0, W - 1.001); y = np.clip(uv[:, 1] * H - 0.5, 0, H - 1.001); i, k = x.astype(int), y.astype(int); fx, fy = (x - i)[:, None], (y - k)[:, None]
    return (A[k, i] * (1 - fx) + A[k, i + 1] * fx) * (1 - fy) + (A[k + 1, i] * (1 - fx) + A[k + 1, i + 1] * fx) * fy


def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def made_normals(M0, nmap, uv, f, b1, b2, flip=-1.0):
    """the surface normal as it was MADE (object space): the delivery's own normals + tangents under its tangent-space map, at samples (face, barycentrics) of the delivered mesh"""
    P, N, F = M0['P'], unit(M0['N']), M0['F']; U = M0['UV']
    e1, e2 = P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]; d1, d2 = U[F[:, 1]] - U[F[:, 0]], U[F[:, 2]] - U[F[:, 0]]
    det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; det = np.where(np.abs(det) < 1e-14, 1e-14, det)
    Tf = unit((e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / det[:, None]); sg = np.sign(det)
    acc_t = np.zeros_like(P); hand = np.zeros(len(P))
    for k in range(3):   # (MikkTSpace's way: a corner's face tangent laid in the corner's plane, weighed by its angle)
        v = F[:, k]; a, b = unit(P[F[:, (k + 1) % 3]] - P[v]), unit(P[F[:, (k + 2) % 3]] - P[v]); ang = np.arccos(np.clip((a * b).sum(1), -1, 1))
        t = unit(Tf - N[v] * (Tf * N[v]).sum(1, keepdims=True)); np.add.at(acc_t, v, t * ang[:, None]); np.add.at(hand, v, sg * ang)
    T = unit(acc_t); w = np.where(hand < 0, -1.0, 1.0)
    b0 = 1 - b1 - b2; mix = lambda A: A[F[f, 0]] * b0[:, None] + A[F[f, 1]] * b1[:, None] + A[F[f, 2]] * b2[:, None]
    n, t = mix(N), mix(T); bt = np.cross(n, t) * (w[F[f, 0]] * flip)[:, None]
    m = sample(nmap, uv) / 255.0 * 2 - 1
    return unit(t * m[:, 0:1] + bt * m[:, 1:2] + n * m[:, 2:3])


def fill(A, have):
    """what no chart covers: the nearest cover averaged outwards (coarse to fine), so a mip or the codec never meets an edge at a chart's rim"""
    if A.shape[0] % 2 or A.shape[0] <= 2:   # (as coarse as it halves: the rest = the mean)
        return np.where(have[:, :, None], A, A[have].mean(0) if have.any() else 0)
    w = have.astype(np.float64)[:, :, None]; h2, w2 = A.shape[0] // 2, A.shape[1] // 2
    q = lambda X: X.reshape(h2, 2, w2, 2, -1).sum((1, 3))
    sw = q(w); low = fill(np.where(sw > 0, q(A * w) / np.maximum(sw, 1e-9), 0), sw[:, :, 0] > 0)
    up = np.pad(low.repeat(2, 0).repeat(2, 1), ((1, 1), (1, 1), (0, 0)), 'edge'); up = sum(up[a:a + 2 * h2, b:b + 2 * w2] for a in (0, 1, 2) for b in (0, 1, 2)) / 9.0
    return np.where(have[:, :, None], A, up)


def seam_ease(M, uvv, old, pic, alike):
    """THE SEAMS: where two charts meet on the body their pictures disagree a little (the delivery baked each alone: a pale line down the face) → a correction a sample:
    both sides brought to their mean AT the seam, eased out over the triangle beside it. `alike(a, b)` = the two are one surface (never an armour's edge, never skin against an eye)"""
    F = M['F']; n = int(uvv.max()) + 1; uv = np.zeros((n, 2)); uv[uvv] = old; val = pic(uv)
    _, pv = np.unique(np.round(M['P'], 4), axis=0, return_inverse=True); pv = pv.reshape(-1); at = np.zeros(n, np.int64); at[uvv] = pv
    order = np.argsort(at, kind='stable'); cut = np.flatnonzero(np.diff(at[order])) + 1; dv = np.zeros_like(val)
    for g in np.split(order, cut):
        if len(g) > 1:
            for i in g: k = g[alike(np.repeat(val[i:i + 1], len(g), 0), val[g])]; dv[i] = val[k].mean(0) - val[i]
    E = {}
    for f in range(len(F)):
        for k in range(3):
            a, b = int(pv[F[f, k]]), int(pv[F[f, (k + 1) % 3]])
            if a != b: E.setdefault((min(a, b), max(a, b)), []).append((f, k, a < b))
    pair = [e for e in E.values() if len(e) == 2 and {int(uvv[F[e[0][0], e[0][1]]]), int(uvv[F[e[0][0], (e[0][1] + 1) % 3]])} != {int(uvv[F[e[1][0], e[1][1]]]), int(uvv[F[e[1][0], (e[1][1] + 1) % 3]])}]
    T = 9; res = np.zeros((len(F), 3, T, val.shape[1])); s = np.linspace(0, 1, T)[None, :, None]
    fk = [(np.array([e[q][0] for e in pair]), np.array([e[q][1] for e in pair]), np.array([e[q][2] for e in pair])) for q in (0, 1)]; line = []
    for f, k, fw in fk:   # (both sides walked from the lower position to the higher)
        a, b = uvv[F[f, k]], uvv[F[f, (k + 1) % 3]]; a, b = np.where(fw, a, b), np.where(fw, b, a); q = uv[a][:, None] * (1 - s) + uv[b][:, None] * s
        line.append((pic(q.reshape(-1, 2)).reshape(len(f), T, -1), dv[a][:, None] * (1 - s) + dv[b][:, None] * s))
    ok = alike(line[0][0].reshape(-1, val.shape[1]), line[1][0].reshape(-1, val.shape[1])).reshape(-1, T, 1); mean = (line[0][0] + line[1][0]) / 2
    for (f, k, fw), (own, lin) in zip(fk, line): r = np.where(ok, mean - own - lin, 0); res[f, k] = np.where(fw[:, None, None], r, r[:, ::-1])
    def delta(ff, u, v, w0):
        B = np.stack([w0, u, v], 1); d = (dv[uvv[F[ff]]] * B[:, :, None]).sum(1)
        for k in range(3):
            a, b, o = B[:, k], B[:, (k + 1) % 3], B[:, (k + 2) % 3]; t = np.clip(b / np.maximum(a + b, 1e-9), 0, 1) * (T - 1); i = np.minimum(t.astype(np.int64), T - 2); w = (t - i)[:, None]
            d += (res[ff, k, i] * (1 - w) + res[ff, k, i + 1] * w) * ((1 - np.clip(o, 0, 1)) ** 2)[:, None]
        return d
    return delta, len(pair)


def edges_of(O, P, have, wide):
    """how the surface bends at every sample, 1/m (+ = an edge that stands out, − = a valley): the made normals against the place, over ± half of `wide` metres, never across a cut in the atlas"""
    S = len(O); d1 = np.linalg.norm(np.roll(P, -1, 1) - P, axis=2); step = float(np.median(d1[have & np.roll(have, -1, 1)])); r = max(1, int(round(wide / 2 / step)))
    k = np.zeros((S, S)); w = np.zeros((S, S))
    for ax in (0, 1):
        for q in range(1, r + 1):
            a, b = np.roll(O, q, ax), np.roll(O, -q, ax); dp = np.roll(P, -q, ax) - np.roll(P, q, ax); d2 = (dp * dp).sum(2)
            ok = have & np.roll(have, q, ax) & np.roll(have, -q, ax) & (d2 < (2 * q * step * 2.2) ** 2) & (d2 > (2 * q * step * 0.2) ** 2)
            k += np.where(ok, ((b - a) * dp).sum(2) / np.maximum(d2, 1e-12), 0); w += ok
    return k / np.maximum(w, 1)


def plate_edges(a, k1, k2):
    """THE PLATES, told apart from across the roof: a worn, lighter edge where the armour stands out, a darker line where two plates meet — on the armour alone (grey + dark: never the skin, an eye, a light)"""
    lum = a.mean(1); grey = 1 - np.clip((a.max(1) - a.min(1) - 14) / 14, 0, 1); arm = grey * np.clip((150 - lum) / 30, 0, 1) * np.clip((lum - 14) / 14, 0, 1)
    out = np.clip(np.maximum((k1 - 24) / 34, (k2 - 7) / 12), 0, 1) * arm; low = np.clip(np.maximum((-k1 - 20) / 55, (-k2 - 6) / 18), 0, 1) * arm
    return a * (1 + 0.04 * arm)[:, None] * (1 - 0.6 * low)[:, None] * (1 - 0.58 * out)[:, None] + np.array([168.0, 178.0, 182.0]) * (0.58 * out)[:, None]


def bake_surface(j, bn, M0, M, tex, nrm, pads=()):
    """THE BRUTE's PICTURES for the mesh that ships: the charts drawn in (`inset_uv` → the new UVs), every picture sampled through them at 4 × 4 a texel, a texel only
    ever filled from ONE chart — albedo + glow at `tex`, at `nrm` the bent normal (the MADE normal in the shipped mesh's own frame, as horde.js builds it) + the roughness"""
    mat = j['materials'][0]; pbr = mat['pbrMetallicRoughness']
    pic = lambda i: np.asarray(image_of(j, bn, i), np.float64)
    alb, em, nm, mr = pic(pbr['baseColorTexture']['index']), pic(mat['emissiveTexture']['index']), pic(mat['normalTexture']['index']), pic(pbr['metallicRoughnessTexture']['index'])
    alb = alb + np.clip((alb.mean(2, keepdims=True) - 130) / 40, 0, 1) * np.array([7.0, 0.0, -1.0]) * (alb[:, :, 1:2] - alb[:, :, 0:1] < 40)   # (the pale skin a breath less green, as the target's)
    # the made normals on the delivery's own atlas (an object-space picture, its rims grown)
    S0 = 2048; f, u, v = raster(M0['UV'], M0['F'], S0); yy, xx = np.nonzero(f >= 0)
    O = np.zeros((S0, S0, 3)); O[yy, xx] = made_normals(M0, nm, np.stack([(xx + 0.5) / S0, (yy + 0.5) / S0], 1), f[yy, xx], u[yy, xx].astype(np.float64), v[yy, xx].astype(np.float64)); O = fill(O, f >= 0)
    fv = M0['F'][f[yy, xx]]; b1_, b2_ = u[yy, xx].astype(np.float64)[:, None], v[yy, xx].astype(np.float64)[:, None]; PL = np.zeros((S0, S0, 3)); PL[yy, xx] = M0['P'][fv[:, 0]] * (1 - b1_ - b2_) + M0['P'][fv[:, 1]] * b1_ + M0['P'][fv[:, 2]] * b2_
    K1, K2 = (edges_of(O, PL, f >= 0, w)[:, :, None] for w in (0.009, 0.032))
    uvv, chart = uv_islands(M); old = M['UV']; new = np.round(inset_uv(M, uvv, 1.0 / min(tex, nrm)) * 65535) / 65535
    P, F = M['P'], M['F']; N = np.round(unit(M['N']) * 127) / 127   # (the bytes the file keeps)
    e1, e2 = P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]; d1, d2 = new[F[:, 1]] - new[F[:, 0]], new[F[:, 2]] - new[F[:, 0]]

    made = lambda q: unit(sample(O, q)); paint = lambda q: sample(alb, q)
    ease_n, seams = seam_ease(M, uvv, old, made, lambda a, b: (a * b).sum(1) > 0.82)
    ease_a, _ = seam_ease(M, uvv, old, paint, lambda a, b: np.abs(a - b).max(1) < 48)

    def bake(S, grids):
        K = 4; f, b1, b2 = raster(new, F, S * K); f = f.reshape(S, K, S, K).transpose(0, 2, 1, 3).reshape(S * S, K * K); b1 = b1.reshape(S, K, S, K).transpose(0, 2, 1, 3).reshape(S * S, -1); b2 = b2.reshape(S, K, S, K).transpose(0, 2, 1, 3).reshape(S * S, -1)
        ch = np.where(f >= 0, chart[f], -1); have = (ch >= 0).any(1); own = np.zeros(S * S, np.int64); best = np.zeros(S * S, np.int64)
        for k in range(K * K):   # (a texel's own chart: the one that covers most of it — the first of equals)
            c = np.where(ch[:, k] >= 0, (ch == ch[:, k:k + 1]).sum(1), 0); m = c > best; best[m] = c[m]; own[m] = ch[m, k]
        t, k = np.nonzero((ch == own[:, None]) & have[:, None]); ff, u, v = f[t, k], b1[t, k].astype(np.float64), b2[t, k].astype(np.float64); w0 = 1 - u - v
        uv = old[F[ff, 0]] * w0[:, None] + old[F[ff, 1]] * u[:, None] + old[F[ff, 2]] * v[:, None]; cnt = np.bincount(t, minlength=S * S)
        out = []
        for g in grids:
            val = g(uv, ff, u, v, w0); A = np.stack([np.bincount(t, val[:, c], S * S) for c in range(val.shape[1])], 1) / np.maximum(cnt, 1)[:, None]
            out.append(fill(A.reshape(S, S, -1), have.reshape(S, S)))
        return out

    # THE FACE: far from the eyes, the nose + the mouth the skin takes one smooth colour + the mesh's own smooth normal (the delivery's charts each kept their own: a patchwork); the wrinkles round the eyes stay
    EYES = np.array([[0.196, 2.232, 0.337], [-0.062, 2.232, 0.337]])
    _, pv = np.unique(np.round(P, 4), axis=0, return_inverse=True); pv = pv.reshape(-1); nv = int(pv.max()) + 1; vf = pv[F]
    mid = paint(old[F].mean(1)); wf = np.linalg.norm(np.cross(e1, e2), axis=1) * np.clip((mid.mean(1) - 130) / 40, 0, 1); C = np.zeros((nv, 3)); W = np.zeros(nv)
    for k in range(3): np.add.at(C, vf[:, k], mid * wf[:, None]); np.add.at(W, vf[:, k], wf)
    for _ in range(4):   # (spread along the mesh)
        c2, w2 = C.copy(), W.copy()
        for k in range(3):
            for q in (1, 2): np.add.at(c2, vf[:, k], 0.25 * C[vf[:, (k + q) % 3]]); np.add.at(w2, vf[:, k], 0.25 * W[vf[:, (k + q) % 3]])
        s = np.maximum(w2, 1e-12); C, W = c2 / s[:, None] * np.maximum(W, 1e-9)[:, None], np.maximum(W, 1e-9)
    C = C / W[:, None]
    def skin_at(ff, u, v, w0, col):
        q = P[F[ff, 0]] * w0[:, None] + P[F[ff, 1]] * u[:, None] + P[F[ff, 2]] * v[:, None]; d = np.minimum(*(np.linalg.norm(q - e, axis=1) for e in EYES)); st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
        near = 1 - st(0.13, 0.2, d); mouth = (1 - st(0.07, 0.12, np.abs(q[:, 0] - 0.067))) * (1 - st(2.17, 2.23, q[:, 1])) * st(0.28, 0.34, q[:, 2])
        return np.clip((col.mean(1) - 130) / 40, 0, 1) * st(1.9, 1.97, q[:, 1]), np.maximum(near, mouth)

    # THE FACETS' LINES: a thin light line along the mesh's own creases that stand out — on the shoulder pads from ~ 18° on (they read as balls without), elsewhere the hard ones alone
    fnm = unit(np.cross(e1, e2)); area2 = np.linalg.norm(np.cross(e1, e2), axis=1); pad = np.isin(M['PART'][F[:, 0]], pads) if 'PART' in M else np.zeros(len(F), bool); E = {}
    for f in range(len(F)):
        for k in range(3): a_, b_ = int(vf[f, k]), int(vf[f, (k + 1) % 3]); E.setdefault((min(a_, b_), max(a_, b_)), []).append((f, k))
    crease = np.zeros((len(F), 3)); high = np.zeros((len(F), 3))
    for es in E.values():
        if len(es) != 2: continue
        (f, k), (g, l) = es; c = float((fnm[f] * fnm[g]).sum()); out = float(((P[F[g, (l + 2) % 3]] - P[F[f, k]]) * fnm[f]).sum()) < 0; lo, hi = (0.95, 0.88) if pad[f] and pad[g] else (0.8, 0.6)
        if out: crease[f, k] = crease[g, l] = np.clip((lo - c) / (lo - hi), 0, 1)
    for k in range(3): high[:, k] = area2 / np.maximum(np.linalg.norm(P[F[:, (k + 1) % 3]] - P[F[:, k]], axis=1), 1e-9)   # (the height over edge k: the far corner's share × it = the way to the edge, m)

    def lines(a, ff, u, v, w0):
        B = np.stack([w0, u, v], 1); s = np.zeros(len(ff))
        for k in range(3): s = np.maximum(s, crease[ff, k] * (1 - np.clip((B[:, (k + 2) % 3] * high[ff, k] - 0.002) / 0.006, 0, 1)))
        lum = a.mean(1); s *= np.clip((130 - lum) / 30, 0, 1) * np.clip((lum - 30) / 20, 0, 1) * (1 - np.clip((a.max(1) - a.min(1) - 14) / 14, 0, 1))
        return a * (1 - 0.26 * s)[:, None] + np.array([168.0, 178.0, 182.0]) * (0.26 * s)[:, None]

    def skinned(uv, ff, u, v, w0):
        c = paint(uv) + ease_a(ff, u, v, w0); s, keep = skin_at(ff, u, v, w0, c); flat = C[vf[ff, 0]] * w0[:, None] + C[vf[ff, 1]] * u[:, None] + C[vf[ff, 2]] * v[:, None]; k = (0.9 * s * (1 - keep))[:, None]
        return c * (1 - k) + flat * k

    def bent(uv, ff, u, v, w0):
        s, keep = skin_at(ff, u, v, w0, paint(uv)); skin = np.maximum(s * (0.95 - 0.8 * keep), 0.6 * np.clip((paint(uv).mean(1) - 130) / 40, 0, 1) * (s == 0))[:, None]
        want = unit(made(uv) + ease_n(ff, u, v, w0)); n = unit(N[F[ff, 0]] * w0[:, None] + N[F[ff, 1]] * u[:, None] + N[F[ff, 2]] * v[:, None]); want = unit(want * (1 - skin) + n * skin + (want - n) * (0.25 * s * keep)[:, None])
        T = np.cross(e2[ff], n) * d1[ff, 0:1] + np.cross(n, e1[ff]) * d2[ff, 0:1]; B = np.cross(e2[ff], n) * d1[ff, 1:2] + np.cross(n, e1[ff]) * d2[ff, 1:2]
        s = 1 / np.sqrt(np.maximum(np.maximum((T * T).sum(1), (B * B).sum(1)), 1e-30)); T *= s[:, None]; B *= s[:, None]
        tt, bb, tb, a, b = (T * T).sum(1), (B * B).sum(1), (T * B).sum(1), (want * T).sum(1), (want * B).sum(1); det = np.maximum(tt * bb - tb * tb, 1e-6)
        c = np.stack([(a * bb - b * tb) / det, (b * tt - a * tb) / det, np.maximum((want * n).sum(1), 0.05)], 1); c = unit(c); r = np.linalg.norm(c[:, :2], axis=1); k = np.where(r > 0.95, 0.95 / np.maximum(r, 1e-9), 1)
        return c[:, :2] * k[:, None]
    a, g = bake(tex, [lambda uv, *at: lines(plate_edges(skinned(uv, *at), sample(K1, uv)[:, 0], sample(K2, uv)[:, 0]), *at), lambda uv, *_: sample(em, uv)])
    b, r = bake(nrm, [bent, lambda uv, *_: sample(mr, uv)[:, 1:2]])
    return new, a, g, b, r[:, :, 0]


# ---------------------------------------------------------------- one model
def pack(name, spec, manifest):
    src = art_src.need(os.path.join(SRC, *spec['src'].split('/')))
    j, bn = read_glb(src)
    before = os.path.getsize(src)
    M = load_mesh(j, bn, spec)
    tris0 = len(M['F']); M_MADE = M   # (the mesh as delivered: THE SURFACE is sampled from it)
    extras = {'v': 1, 'name': name}
    lines = []
    tex = glow = None
    skinned = bool(j.get('skins'))
    # the Quaternius ships: a palette texture → a colour a face, split so each face owns its corners (flat swatches)
    if M['textured'] and spec['tex'] is None:
        fc, size = palette_colours(j, bn, M)
        F = M['F']; nfc = len(F)
        idx = F.reshape(-1)
        M = {k: (val[idx] if isinstance(val, np.ndarray) and k != 'F' and len(val) == len(M['P']) else val) for k, val in M.items()}
        M['F'] = np.arange(nfc * 3).reshape(-1, 3)
        M['COL'] = np.repeat(fc, 3, axis=0)
        # (the palette's own sRGB colours: written as they are; the reader treats COLOR_0 as sRGB, as JAYWALK's)
        M['COL_SRGB'] = True
        M['UV'] = None; M['textured'] = False
        lines.append(f'palette {size[0]}×{size[1]} → vertex colours')
    elif not M['textured']:
        M['COL'] = lin_to_srgb(M['COL'])   # (the material factors are linear: the file stores sRGB bytes, as JAYWALK's)
    part = None
    if spec.get('rig'):
        # (P8 — THE BRUTE's OWN RIG: its bones, its weights, its cracks + its clips are BUILT here from the mesh as made — nothing of the delivery's rig is used)
        rigmod = _module(spec['rig'])
        B = rigmod.build(dict(M=M, j=j, bn=bn, spec=spec, fps=spec['fps'], kit=globals()))
        M = B['M']; skinned = True   # M['J'] (int, ×4) + M['W'] (0 … 255, summing to 255, ×4) + M['PART'] (uint8: 0 = soft, else 1 + an index into parts)
        poses = np.asarray(B['poses'], np.float64)   # rows × bones × 8: the skin's unit quaternion (x y z w), its translation, 0
        extras.update(bones=len(B['bones']), rows=len(poses), fps=spec['fps'], clips=B['clips'], boneNames=B['bones'], parts=B['parts'], muzzle=B['muzzle'], **B.get('extras', {}))
        extras['poses'] = poses.astype(np.float16).tobytes()
        lines += B.get('lines', [])
    elif skinned:
        used, bnames, J2, W2, skin = reduce_bones(j, M)
        M['J'], M['W'] = J2, W2
        rows, table, rep = sample_clips(j, bn, spec, used, skin)
        nb = len(used)
        data = np.zeros((len(rows), nb, 8), np.float64)
        for r, row in enumerate(rows):
            for b, (q, t) in enumerate(row): data[r, b, :4] = q; data[r, b, 4:7] = t
        extras.update(bones=nb, rows=len(rows), fps=spec['fps'], clips=table, boneNames=[b.split(':')[-1] for b in bnames])
        extras['poses'] = data.astype(np.float16).tobytes()
        lines.append(f'bones {len(skin["joints"])} → {nb} (fingers + leaf ends folded into their hands / parents)')
        lines += ['  ' + x for x in rep]
    if M['COL'] is not None: M['COL'] = np.round(M['COL'] * 255) / 255   # (the bytes the file keeps: equal bytes weld)
    if spec.get('flat'):
        M['N'] = np.zeros_like(M['N']); extras['flat'] = 1
        lines.append('faceted: no normals ship (flat-shaded in the view)')
    # the mesh: decimated (seams kept) or welded
    if spec.get('tris') and len(M['F']) > spec['tris']:
        M = decimate(M, spec['tris'], (M['J'], M['W']) if skinned else None)
    else:
        M = weld(M)
    M = order_mesh(M)
    if 'PART' in M: part = M['PART'].astype(np.uint8)
    # THE OVERLORD's cape: the sway weight a vertex — behind the back plane, below the collar, more the lower it hangs
    sway = None
    if spec.get('sway'):
        P = M['P']; H = P[:, 1].max()
        back = np.clip((-P[:, 2] - 0.15) / 0.35, 0, 1)          # behind the body's back (the cape hangs at −z)
        low = np.clip((0.80 * H - P[:, 1]) / (0.70 * H), 0, 1)   # 0 at the shoulders → 1 at the hem
        side = np.clip((np.abs(P[:, 0]) - 0.55) / 0.6, 0, 1)    # the cape's wide edges past the arms
        sway = np.clip(np.maximum(back, side * 0.8) * low, 0, 1)
        lines.append(f'cape sway: {int((sway > 0.05).sum())} of {len(P)} vertices move')
    more = []
    if name in SURFACE:
        Q = SURFACE[name]; grey = lambda A: Image.fromarray(np.clip(np.round(A), 0, 255).astype(np.uint8))
        M['UV'], a, g_, b, r_ = bake_surface(j, bn, M_MADE, M, Q['tex'], Q['nrm'], [1 + k for k, n in enumerate(extras.get('parts', [])) if n.startswith('pad')])
        tex = webp(grey(a), Q['texQ']); glow = webp(grey(g_).resize((spec['glow'], spec['glow']), Image.LANCZOS), 85)
        more = [('nrm', webp(grey(np.concatenate([b[:, :, 0], b[:, :, 1]], 1) * 127.5 + 127.5), Q['nrmQ'])), ('rough', webp(grey(r_).resize((Q['rough'], Q['rough']), Image.LANCZOS), Q['roughQ']))]
        extras['glowK'] = f4(j['materials'][0].get('extensions', {}).get('KHR_materials_emissive_strength', {}).get('emissiveStrength', 1.0))
        lines.append(f'the surface, re-baked chart by chart: albedo {Q["tex"]} ({len(tex) / 1024:.1f} KB) · glow {spec["glow"]} ({len(glow) / 1024:.1f}) · bent normal {Q["nrm"]} × 2 channels ({len(more[0][1]) / 1024:.1f}) · roughness {Q["rough"]} ({len(more[1][1]) / 1024:.1f})')
    elif M['textured']:
        mat = j['materials'][0]
        alb = image_of(j, bn, mat['pbrMetallicRoughness']['baseColorTexture']['index'])
        tex = webp(alb.resize((spec['tex'], spec['tex']), Image.LANCZOS), 80)
        lines.append(f'albedo {alb.size[0]} → {spec["tex"]} WebP ({len(tex) // 1024} KB); the normal + roughness maps dropped (they don\'t read at game size)')
        if spec.get('glow') and 'emissiveTexture' in mat:
            em = image_of(j, bn, mat['emissiveTexture']['index'])
            glow = webp(em.resize((spec['glow'], spec['glow']), Image.LANCZOS), 85)
            extras['glowK'] = f4(mat.get('extensions', {}).get('KHR_materials_emissive_strength', {}).get('emissiveStrength', 1.0))
            lines.append(f'glow {em.size[0]} → {spec["glow"]} WebP ({len(glow) // 1024} KB)')
    # an OPEN mesh (the Meshy plates: open shells straight from the delivery) whose material was double-sided stays double-sided
    if j['materials'][0].get('doubleSided'):
        # (corners split by a seam are separate vertices: count by POSITION)
        _, inv = np.unique(np.round(M['P'], 5), axis=0, return_inverse=True); inv = inv.reshape(-1); E = {}
        for f in M['F']:
            for k in range(3):
                a, b = int(inv[f[k]]), int(inv[f[(k + 1) % 3]]); key = (min(a, b), max(a, b)); E[key] = E.get(key, 0) + 1
        open_edges = sum(1 for v in E.values() if v == 1)
        if open_edges:
            extras['double'] = 1; lines.append(f'{open_edges} open edges (as delivered): drawn DOUBLE-SIDED, as the source material')
    P = M['P']
    extras['size'] = [f4(float(P[:, k].max() - P[:, k].min())) for k in range(3)]
    extras['tris'] = int(len(M['F']))
    path = os.path.join(OUT_M, f'{name}.glb')
    write_model(path, name, M, spec, extras, tex, glow, sway, part, more)
    after = os.path.getsize(path)
    manifest[f'models/{name}.glb'] = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    print(f'{name}: {before / 1048576:.2f} MB → {after / 1024:.0f} KB · tris {tris0} → {len(M["F"])} · verts {len(P)}')
    for l in lines: print('  ' + l)
    return before, after


def burst_atlas(manifest):
    """the death burst's sprites: Kenney's Particle Pack (CC0) — 4 cells, 128 px each, white on black alpha (the view colours them)"""
    z = zipfile.ZipFile(art_src.need(PARTICLES))
    names = ['circle_05', 'spark_04', 'star_06', 'smoke_04']
    atlas = Image.new('LA', (256, 256), (0, 0))
    for i, n in enumerate(names):
        im = Image.open(io.BytesIO(z.read(f'PNG/{n}.png'))).convert('LA').resize((128, 128), Image.LANCZOS)
        L, A = im.split()
        a = Image.fromarray(np.minimum(np.asarray(L, dtype=np.uint16), np.asarray(A, dtype=np.uint16)).astype(np.uint8))
        atlas.paste(Image.merge('LA', (Image.new('L', (128, 128), 255), a)), ((i % 2) * 128, (i // 2) * 128))
    out = os.path.join(OUT, 'fx', 'burst.webp')
    atlas.convert('RGBA').save(out, 'WEBP', lossless=True, method=6, exact=False)
    manifest['fx/burst.webp'] = hashlib.sha256(open(out, 'rb').read()).hexdigest()
    print(f'fx/burst.webp: {", ".join(names)} (Kenney Particle Pack, CC0) → {os.path.getsize(out) // 1024} KB')


def lab_floor(manifest):
    """THE MODELS LAB's floor only (rough — the real roof is P6's): the Space Kit's roof concrete, 512 px, WebP"""
    im = Image.open(art_src.need(os.path.join(SRC, 'textures', 'roof-concrete-color.jpg'))).convert('RGB').resize((512, 512), Image.LANCZOS)
    os.makedirs(os.path.join(OUT, 'lab'), exist_ok=True)
    out = os.path.join(OUT, 'lab', 'roof.webp'); im.save(out, 'WEBP', quality=72, method=6)
    manifest['lab/roof.webp'] = hashlib.sha256(open(out, 'rb').read()).hexdigest()
    print(f'lab/roof.webp: textures/roof-concrete-color.jpg → 512 px → {os.path.getsize(out) // 1024} KB (the models lab floor)')


def world_art(manifest):
    """P6 — THE WORLD's pictures: the two APPROVED skylines (level/skyline-night.png · skyline-day-v3A.png, 3072 × 1024 wraps), each cut to
    the band the game shows — rows 20 … 700, a 2,048-px window round its moon / its sun + bridge — at 1280 × 425 (the background is drawn
    at half the canvas's resolution: a phone shows ~600 of its pixels across). The sky VARIANTS are a grade in the view: no second picture."""
    os.makedirs(os.path.join(OUT, 'world'), exist_ok=True)
    for name, src, x0 in (('sky-night', 'skyline-night.png', 366), ('sky-day', 'skyline-day-v3A.png', 160)):
        im = Image.open(art_src.need(os.path.join(SRC, 'level', src))).convert('RGB').crop((x0, 20, x0 + 2048, 700)).resize((1280, 425), Image.LANCZOS)
        out = os.path.join(OUT, 'world', name + '.webp'); im.save(out, 'WEBP', quality=80, method=6)
        manifest[f'world/{name}.webp'] = hashlib.sha256(open(out, 'rb').read()).hexdigest()
        print(f'world/{name}.webp: level/{src} [{x0} … {x0 + 2048}] × [20 … 700] → 1280 × 425 → {os.path.getsize(out) // 1024} KB')


CREDITS_MD = """# LIGHTS OUT — the packed files' credits (written by scripts/build-lightsout-assets.py)

- `models/brute.glb` — **3D model generated with Meshy** (Meshy free plan: this credit is REQUIRED). Its rig + every clip are ours, built in code (scripts/lightsout_brute_rig.py).
- `models/trooper.glb` — "SWAT" by **Quaternius** (quaternius.com), CC0 1.0. Downed + Revive: Mixamo, retargeted, baked.
- `models/walker.glb` — "Alien low poly" by **Smithy217** (BlendSwap 66561), CC0 1.0. Rig + Walk / Death: Meshy presets; Attack: Mixamo "Mutant Swiping", baked.
- `models/swarmer.glb` — made with Meshy on Ben's paid Pro plan (owned). Run: Mixamo "Running Crawl", baked.
- `models/overlord.glb` — made with Meshy on Ben's paid Pro plan (owned). Not rigged.
- `models/mothership.glb` — "Pancake", `models/scout.glb` — "Striker": **Quaternius**, Ultimate Spaceships Pack (May 2021), CC0 1.0 (re-tinted in code).
- `fx/burst.webp` — circle_05 · spark_04 · star_06 · smoke_04 from **Particle Pack** by Kenney Vleugels (kenney.nl), CC0 1.0.
- `lab/roof.webp` (the roof's concrete: the game's rooftop + the models lab's floor) — Concrete 049 from **ambientCG** (ambientcg.com), CC0 1.0.
- `world/sky-night.webp` · `world/sky-day.webp` — the two approved skylines: original art made for the game with Grok (owned), cut to the band the game shows.
- THE ROOFTOP (the cover, the helipad, the railings, the walkway) and THE STREETS BELOW (the blocks, the lamps, the traffic) are built in code: no file.

THE MIXAMO CLIPS: used only BAKED into these files (a pose a frame); the raw FBX / clip files are never committed or shipped (Adobe's terms:
royalty-free in games, no raw redistribution, no AI training).
"""


def main():
    man_path = os.path.join(OUT, 'manifest.json')
    manifest = json.load(open(man_path)) if os.path.exists(man_path) and ONLY else {}
    sizes = {}
    for name, spec in CAST.items():
        if ONLY and name not in ONLY: continue
        sizes[name] = pack(name, spec, manifest)
    if not ONLY or 'fx' in ONLY: burst_atlas(manifest)
    if not ONLY or 'lab' in ONLY: lab_floor(manifest)
    if not ONLY or 'world' in ONLY: world_art(manifest)
    with open(os.path.join(OUT, 'CREDITS.md'), 'w', newline='\n', encoding='utf-8') as f: f.write(CREDITS_MD)
    with open(man_path, 'w', newline='\n') as f:
        json.dump({k: manifest[k] for k in sorted(manifest)}, f, indent=1); f.write('\n')
    print('\n| model | before | after |\n| --- | --- | --- |')
    for n, (b, a) in sizes.items(): print(f'| {n} | {b / 1048576:.2f} MB | {a / 1024:.0f} KB |')


if __name__ == '__main__':
    main()
