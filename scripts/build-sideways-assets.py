#!/usr/bin/env python3
"""SIDEWAYS P2A + P2B — THE FILES IN (docs/sideways.md "THE ASSETS"): COPIES the owner's delivered pictures into the repo, small. The originals
(Downloads\\grok\\sideways\\ by default) are only READ — never moved, renamed or edited. FREEFALL's pattern (build-freefall-assets.py).

    python -P -E scripts/build-sideways-assets.py [source folder] [--only=sky,clouds,road,world]
    (-P -E: nothing is imported from the script's folder / the working folder / the environment; numpy lives in the user's site-packages,
     which -I would hide)

  THE 8 SKY STAGES → assets/sideways/sky/night-1 … night-4.webp · day-1 … day-4.webp (made with Grok for this game: no credit needed)
        night = look\\sky\\sky-N1-purple.png + look\\sky\\v2\\sky-N2-magenta.png · sky-N3-teal.png · sky-N4-midnight.png
        day   = look\\sky\\sky-D1-peach.png  + look\\sky\\v2\\sky-D2-rose.png · sky-D3-gold-r2.png (NOT the old sky-D3-gold.png) · sky-D4-mint.png
        KEPT AT THEIR REAL SIZE (1280 × 720 — the image tool's own: never upscaled), WebP q 96, sharp chroma: THE GRADIENTS MUST NOT
        BAND — measured after the save on the sky's smooth strips: a strip's mean may not step more from row to row than the delivery's
        own + 1 level of 255, and may never stand still for more than 8 rows and then jump (a staircase's tread — the delivery's
        own: 1 – 3 rows). The view adds its own ± 1 level dither when it draws. The worst pixel error is printed. THE STAGES OF A LOOK ARE ALIGNED: the horizon row of every
        stage is measured and must sit within 2 px of its master's (a crossfade never ghosts).
  THE CLOUDS → assets/sideways/sky/clouds.webp — look\\clouds\\clouds-C1-puffs-alpha.png (6 puffs) + clouds-C2-wisps-alpha.png (5 wisps):
        each cloud found by itself (the delivery keeps them apart), cut out and set in its own cell of ONE grey atlas (4 × 3 cells of
        512 × 256; a cloud's alpha = the grey — the delivery's own rule: its light IS its alpha), q 86.
  js/games/sideways/sky-data.js — GENERATED (never edited by hand): each stage's horizon row + its PALETTE measured off the picture (the
        upper sky · the sky at the horizon · the sun · the sea) — the view's haze, cloud tints, water tint and glitter follow the stage
        without a second look at the picture — and the atlas's cells (how much of its cell each cloud fills).
  assets/sideways/sky/CREDITS.md — "made with Grok for this game".
  THE WATER's ripple map is FREEFALL's (assets/freefall/fx/water-normal.webp — reused, no copy).
  THE ROAD (P2B) → assets/sideways/road/ — textures\\ (ambientCG, CC0 — its notes.txt):
        asphalt.webp          Asphalt 023 S: the COLOUR in RGB + the ROUGHNESS in the alpha (one picture, one sampler), 512 x 512
        asphalt-normal.webp   its normal map (OpenGL: +Y up — three.js's), 512 x 512
        concrete.webp         Concrete 034: the colour, 512 x 256 (the delivery's is 2 : 1)     concrete-normal.webp   its normal map, 256 x 128
        (1K in the delivery: a tile is a few metres of road seen from 65 m — at the phone's 3x a 512 tile is already drawn smaller than
         itself. The concrete's ROUGHNESS map is not shipped: the barriers + piers are lit matte, there is no gloss for it to shape.)
        Each tile is checked to WRAP (its left / right + top / bottom edges agree as closely as two neighbouring columns inside it).
  THE LAMP + THE SIGN (P2B) → assets/sideways/models/lamp.glb · sign.glb — models\\ (Kenney, CC0): the owner's files BYTE FOR BYTE
        (street-lamp-kenney-light-curved.glb · sign-gantry-kenney-sign-highway-wide.glb). Their colour is a palette picture the files only
        NAME (Textures/colormap.png — not in the delivery): the view colours them itself, by the palette cell each face points at.
  assets/sideways/road/CREDITS.md + assets/sideways/models/CREDITS.md (the Kenney lines added) — CC0: no credit is required, the
        courtesy lines are kept (and shown on the lab's panel: a .md never ships).
  THE WORLD (P2C) → assets/sideways/models/billboard.glb — models\\billboard-kenney-billboard-blankface.glb (Kenney "Racing Kit", CC0;
        its banner blanked by the delivery) BYTE FOR BYTE · assets/sideways/world/boards.webp — THE BILLBOARDS' three faces
        (look\\billboards\\: the chrome flamingo, the neon palm, the cocktail glass — made with Grok for this game), each 640 x 360,
        one over the other in ONE picture · assets/sideways/title/logo.webp — THE LOGO "DRIFT" (title\\v3\\title-4-drift.png, made with
        Grok for this game): CROPPED to the word + its speed trails, AT ITS OWN SIZE (never resized), STILL ON PURE BLACK (the view
        draws it so the black vanishes — never keyed here); its outer rim is checked to be black.
"""
import sys, os, json, shutil, struct
import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
import importlib.util as _ilu
_s = _ilu.spec_from_file_location('art_src', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_src.py'))
art_src = _ilu.module_from_spec(_s); _s.loader.exec_module(art_src)
SRC = art_src.need(ARGS[0]) if ARGS else art_src.source_dir('sideways', r'C:\Users\benja\Downloads\grok\sideways')
ONLY = next((a[7:].split(',') for a in sys.argv[1:] if a.startswith('--only=')), None)
OUT = os.path.join(ROOT, 'assets', 'sideways', 'sky')
DATA = os.path.join(ROOT, 'js', 'games', 'sideways', 'sky-data.js')
os.makedirs(OUT, exist_ok=True)
ROAD = os.path.join(ROOT, 'assets', 'sideways', 'road')
MODELS = os.path.join(ROOT, 'assets', 'sideways', 'models')
want = lambda step: ONLY is None or step in ONLY
kb = lambda p: f'{os.path.getsize(p) / 1024:.0f} KB'

W, H = 1280, 720
STAGES = {
    'night': [('look/sky/sky-N1-purple.png', 'purple'), ('look/sky/v2/sky-N2-magenta.png', 'magenta'), ('look/sky/v2/sky-N3-teal.png', 'teal'), ('look/sky/v2/sky-N4-midnight.png', 'midnight')],
    'day': [('look/sky/sky-D1-peach.png', 'peach'), ('look/sky/v2/sky-D2-rose.png', 'rose'), ('look/sky/v2/sky-D3-gold-r2.png', 'gold'), ('look/sky/v2/sky-D4-mint.png', 'mint')],
}
SKY_Q = 96
STEP_MORE, TREAD_MAX = 1.0, 8
CLOUDS = [('look/clouds/clouds-C1-puffs-alpha.png', 6, 'puff'), ('look/clouds/clouds-C2-wisps-alpha.png', 5, 'wisp')]
CELL_W, CELL_H, COLS, ROWS = 512, 256, 4, 3


def horizon(a):
    """the horizon row: where the picture changes most from one row to the next, away from the sun's column (the outer thirds, the lower half)"""
    g = a.astype(np.float32).mean(axis=2)
    side = np.concatenate([g[:, :W // 4], g[:, -W // 4:]], axis=1)
    rows = side.mean(axis=1)
    d = np.abs(rows[1:] - rows[:-1])
    d[:H // 2] = 0
    # (the skyline's base sits ON the sea line: the strongest row-to-row change of the lower half)
    return int(np.argmax(d)) + 1


STRIPS = (slice(8, 120), slice(-120, -8), slice(300, 420), slice(860, 980))


def band(a, y0, y1):
    """BANDING, measured on the sky's smooth strips (rows y0 … y1): → (the worst step of a strip's mean from one row to the next, in levels
    of 255 · the longest TREAD: rows over which a strip's mean stands still (< 0.12 a row) before it jumps ≥ 0.8 — a staircase's step).
    A smooth gradient has small steps and no treads; a banded one stands still for tens of rows, then jumps"""
    step, tread = 0.0, 0
    for sl in STRIPS:
        g3 = a[y0:y1, sl].astype(np.float32).mean(axis=1)
        step = max(step, float(np.abs(g3[1:] - g3[:-1]).max()))
        g = g3.mean(axis=1); run = 0
        for v in np.abs(g[1:] - g[:-1]):
            if v < 0.12:
                run += 1
            else:
                if v > 0.8:
                    tread = max(tread, run)
                run = 0
    return step, tread


def mean(a, y0, y1, x0, x1):
    return [int(round(v)) for v in a[y0:y1, x0:x1].reshape(-1, 3).astype(np.float64).mean(axis=0)]


def sky():
    data = {}
    for look, files in STAGES.items():
        rows = []
        for i, (rel, name) in enumerate(files):
            im = Image.open(art_src.need(os.path.join(SRC, *rel.split('/')))).convert('RGB')
            assert im.size == (W, H), f'{rel}: {im.size} (the stages are 1280 × 720 — kept at their real size)'
            a = np.asarray(im)
            out = os.path.join(OUT, f'{look}-{i + 1}.webp')
            im.save(out, 'WEBP', quality=SKY_Q, method=6, use_sharp_yuv=True)
            b = np.asarray(Image.open(out).convert('RGB'))
            assert b.shape == a.shape
            hz = horizon(a)
            err = np.abs(a.astype(np.int16) - b.astype(np.int16))
            (s0, t0), (s1, t1) = band(a, 20, hz - 150), band(b, 20, hz - 150)
            assert s1 <= s0 + STEP_MORE and t1 <= TREAD_MAX, f'{rel}: the saved sky would band — a step of {s1:.2f} levels a row (the delivery: {s0:.2f}, the line: + {STEP_MORE}), a tread of {t1} rows (the line: {TREAD_MAX})'
            # the sun: the brightest spot of the middle column band, at or above the horizon
            mid = a[max(0, hz - 220):hz, W // 2 - 60:W // 2 + 60].astype(np.float32).sum(axis=2)
            sy, sx = np.unravel_index(int(np.argmax(mid)), mid.shape)
            sun_row = max(0, hz - 220) + int(sy)
            pal = {
                'top': mean(a, 20, 120, 0, W),
                'mid': mean(a, hz // 2 - 40, hz // 2 + 40, 0, W),
                'hor': mean(a, hz - 60, hz - 30, 0, W // 4) if True else None,
                'sun': mean(a, max(0, sun_row - 14), sun_row + 14, W // 2 - 40, W // 2 + 40),
                'sea': mean(a, hz + 40, H - 10, 0, W // 3),
            }
            # (the sky at the horizon: both outer quarters, clear of the skyline's towers — the rows just above the tallest spire are the haze)
            ho = np.concatenate([a[hz - 150:hz - 110, :W // 8], a[hz - 150:hz - 110, -W // 8:]], axis=1).reshape(-1, 3).astype(np.float64).mean(axis=0)
            pal['hor'] = [int(round(v)) for v in ho]
            rows.append({'name': name, 'file': f'{look}-{i + 1}.webp', 'horizon': hz, 'sunRow': sun_row, **pal})
            print(f'  {rel} → {os.path.relpath(out, ROOT)}  {W} × {H}  q {SKY_Q}  {kb(out)}  horizon row {hz} · sun row {sun_row} · worst pixel {int(err.max())} (mean {err.mean():.2f}) · banding: the worst row step {s0:.2f} → {s1:.2f} levels, the longest tread {t0} → {t1} rows')
        base = rows[0]['horizon']
        for r in rows:
            assert abs(r['horizon'] - base) <= 2, f'{look}: {r["name"]}\'s horizon (row {r["horizon"]}) is off its master\'s ({base}) — a crossfade would ghost'
        data[look] = rows
    return data


def islands(mask):
    """the separate clouds of a mask → their boxes (x0, y0, x1, y1), biggest first. A flood fill on a quarter-size mask (no scipy here)"""
    q = 4
    h, w = mask.shape[0] // q, mask.shape[1] // q
    small = mask[:h * q, :w * q].reshape(h, q, w, q).max(axis=(1, 3))
    seen = np.zeros_like(small, bool)
    boxes = []
    for y in range(h):
        for x in range(w):
            if not small[y, x] or seen[y, x]:
                continue
            stack = [(y, x)]; seen[y, x] = True
            x0 = x1 = x; y0 = y1 = y; n = 0
            while stack:
                cy, cx = stack.pop(); n += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and small[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; stack.append((ny, nx))
            if n >= 12:
                boxes.append((n, x0 * q, y0 * q, (x1 + 1) * q, (y1 + 1) * q))
    boxes.sort(reverse=True)
    return [b[1:] for b in boxes]


def clouds():
    atlas = np.zeros((ROWS * CELL_H, COLS * CELL_W), np.uint8)
    cells = []
    for rel, count, kind in CLOUDS:
        im = Image.open(art_src.need(os.path.join(SRC, *rel.split('/'))))
        assert im.mode == 'RGBA', f'{rel}: {im.mode} (the -alpha file: its alpha is the cloud)'
        al = np.asarray(im)[..., 3]
        boxes = islands(al > 6)
        assert len(boxes) >= count, f'{rel}: {len(boxes)} clouds found, {count} expected'
        for (x0, y0, x1, y1) in boxes[:count]:
            pad = 6
            x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(al.shape[1], x1 + pad), min(al.shape[0], y1 + pad)
            cut = Image.fromarray(al[y0:y1, x0:x1], 'L')
            k = min((CELL_W - 8) / cut.size[0], (CELL_H - 8) / cut.size[1], 1.0)     # (never upscaled)
            if k < 1.0:
                cut = cut.resize((max(1, round(cut.size[0] * k)), max(1, round(cut.size[1] * k))), Image.LANCZOS)
            i = len(cells)
            cx, cy = (i % COLS) * CELL_W, (i // COLS) * CELL_H
            ox, oy = cx + (CELL_W - cut.size[0]) // 2, cy + (CELL_H - cut.size[1]) // 2
            atlas[oy:oy + cut.size[1], ox:ox + cut.size[0]] = np.asarray(cut)
            cells.append({'kind': kind, 'fw': round(cut.size[0] / CELL_W, 3), 'fh': round(cut.size[1] / CELL_H, 3)})
            print(f'    {kind} {i}: {x1 - x0} × {y1 - y0} px of the delivery → {cut.size[0]} × {cut.size[1]} in cell {i} (× {k:.2f})')
    # (every cell's border is clear: a cloud never bleeds into its neighbour under the mipmaps)
    for i in range(len(cells)):
        cx, cy = (i % COLS) * CELL_W, (i // COLS) * CELL_H
        cell = atlas[cy:cy + CELL_H, cx:cx + CELL_W]
        assert cell[0].max() == 0 and cell[-1].max() == 0 and cell[:, 0].max() == 0 and cell[:, -1].max() == 0, f'cell {i}: a cloud touches its cell\'s edge'
    out = os.path.join(OUT, 'clouds.webp')
    Image.fromarray(atlas, 'L').save(out, 'WEBP', quality=86, method=6)
    print(f'  the clouds → {os.path.relpath(out, ROOT)}  {atlas.shape[1]} × {atlas.shape[0]}  {len(cells)} clouds  {kb(out)}')
    return {'cols': COLS, 'rows': ROWS, 'cells': cells}


def credits():
    with open(os.path.join(OUT, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the sky\n\n'
                'The eight sky stages (`night-1 … night-4.webp`, `day-1 … day-4.webp`) and the clouds (`clouds.webp`): **made with Grok for this game**.\n'
                'No licence needed, no credit required (the delivery: `Downloads\\grok\\sideways\\look\\` — its `README.md` + each folder\'s `notes.txt`).\n\n'
                'Built by `scripts/build-sideways-assets.py` (the pictures are kept at their real size, 1280 × 720 — never upscaled).\n'
                'The water\'s ripple map is FREEFALL\'s (`assets/freefall/fx/water-normal.webp`, made with Grok for FREEFALL — reused, no copy).\n')


def write_data(sky_data, cloud_data):
    hexs = lambda c: '0x' + ''.join(f'{v:02x}' for v in c)
    lines = ['// SIDEWAYS — THE SKY\'s NUMBERS: GENERATED by scripts/build-sideways-assets.py (never edited by hand — docs/sideways.md "THE ASSETS").',
             '// Each stage: its file, its horizon row + its sun\'s row (of 720), and its PALETTE measured off the picture — top (the upper sky) ·',
             '// mid · hor (the sky at the horizon) · sun · sea. THE CLOUDS: the atlas\'s grid + how much of its cell each cloud fills.',
             f'export const SKY_W = {W}, SKY_H = {H};',
             'export const SKY = Object.freeze({']
    for look in ('night', 'day'):
        lines.append(f'  {look}: Object.freeze([')
        for r in sky_data[look]:
            lines.append(f"    Object.freeze({{ name: '{r['name']}', file: '{r['file']}', horizon: {r['horizon']}, sunRow: {r['sunRow']}, top: {hexs(r['top'])}, mid: {hexs(r['mid'])}, hor: {hexs(r['hor'])}, sun: {hexs(r['sun'])}, sea: {hexs(r['sea'])} }}),")
        lines.append('  ]),')
    lines.append('});')
    cells = ', '.join(f"[{c['fw']}, {c['fh']}, {1 if c['kind'] == 'wisp' else 0}]" for c in cloud_data['cells'])
    lines.append(f"/** the atlas: cols × rows cells; a cloud = [the share of its cell's width it fills, of its height, 1 = a wisp (0 = a puff)] */")
    lines.append(f"export const CLOUD_ATLAS = Object.freeze({{ file: 'clouds.webp', cols: {cloud_data['cols']}, rows: {cloud_data['rows']}, cells: Object.freeze([{cells}].map(c => Object.freeze(c))) }});")
    with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')
    print(f'  → {os.path.relpath(DATA, ROOT)}')


ROAD_TEX = [
    # (the delivery's file, ours, size, how it is saved)
    ('textures/road-asphalt023s-1k-color.jpg', 'asphalt.webp', 512, 'colour+rough', 'textures/road-asphalt023s-1k-roughness.jpg'),
    ('textures/road-asphalt023s-1k-normalGL.jpg', 'asphalt-normal.webp', 512, 'normal', None),
    ('textures/concrete-034-1k-color.jpg', 'concrete.webp', 512, 'colour', None),
    ('textures/concrete-034-1k-normalGL.jpg', 'concrete-normal.webp', 256, 'normal', None),
]
ROAD_MODELS = [('models/street-lamp-kenney-light-curved.glb', 'lamp.glb'), ('models/sign-gantry-kenney-sign-highway-wide.glb', 'sign.glb')]


def wraps(a, name):
    """a tile must WRAP: its two outer columns (and rows) may differ no more than neighbours inside it do (× 2 + 2 levels)"""
    f = a.astype(np.float32)
    inner = float(np.abs(f[:, 1:] - f[:, :-1]).mean()); seam_x = float(np.abs(f[:, 0] - f[:, -1]).mean()); seam_y = float(np.abs(f[0] - f[-1]).mean())
    assert seam_x <= inner * 2 + 2 and seam_y <= inner * 2 + 2, f'{name}: the tile does not wrap (seam {seam_x:.1f} / {seam_y:.1f} levels, neighbours inside {inner:.1f})'
    return inner, seam_x, seam_y


def road():
    os.makedirs(ROAD, exist_ok=True)
    said = []
    for rel, name, size, kind, extra in ROAD_TEX:
        im = Image.open(art_src.need(os.path.join(SRC, *rel.split('/')))).convert('RGB')
        assert im.size[0] == 1024 and im.size[1] in (1024, 512), f'{rel}: {im.size}'
        inner, sx, sy = wraps(np.asarray(im), rel)
        tall = size * im.size[1] // im.size[0]
        small = im.resize((size, tall), Image.LANCZOS)
        out = os.path.join(ROAD, name)
        if kind == 'colour+rough':
            r = Image.open(art_src.need(os.path.join(SRC, *extra.split('/')))).convert('L')
            assert r.size == im.size
            rs = r.resize((size, tall), Image.LANCZOS)
            Image.merge('RGBA', (*small.split(), rs)).save(out, 'WEBP', quality=70, alpha_quality=70, method=6, exact=True)
            ra = np.asarray(rs).astype(np.float32)
            said.append(f'roughness mean {ra.mean() / 255:.2f} (p5 {np.percentile(ra, 5) / 255:.2f} … p95 {np.percentile(ra, 95) / 255:.2f})')
        elif kind == 'normal':
            small.save(out, 'WEBP', quality=80, method=6, use_sharp_yuv=True)
        else:
            small.save(out, 'WEBP', quality=78, method=6)
        m = np.asarray(small).reshape(-1, 3).astype(np.float64).mean(axis=0)
        print(f'  {rel} → {os.path.relpath(out, ROOT)}  {size} × {tall}  {kb(out)}  mean rgb {m[0]:.0f} {m[1]:.0f} {m[2]:.0f} · it wraps (seam {sx:.1f} / {sy:.1f} levels, inside {inner:.1f})' + (f' · {said[-1]}' if kind == 'colour+rough' else ''))
    for rel, name in ROAD_MODELS:
        src = art_src.need(os.path.join(SRC, *rel.split('/')))
        b = open(src, 'rb').read()
        assert struct.unpack_from('<I', b, 0)[0] == 0x46546c67, f'{rel}: not a GLB'
        j = json.loads(b[20:20 + struct.unpack_from('<I', b, 12)[0]].decode('utf8'))
        tris = sum(j['accessors'][p['indices']]['count'] for m in j['meshes'] for p in m['primitives']) // 3
        shutil.copyfile(src, os.path.join(MODELS, name))
        print(f'  {rel} → assets/sideways/models/{name}  {len(b)} bytes, byte for byte · {tris} triangles · its palette picture is only named ({j["images"][0].get("uri")}): the view colours it')
    with open(os.path.join(ROAD, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the road\'s textures\n\n'
                '- `asphalt.webp` (colour + roughness) · `asphalt-normal.webp`: **Asphalt 023 S by ambientCG.com (CC0)** — https://ambientcg.com/view?id=Asphalt023S\n'
                '- `concrete.webp` · `concrete-normal.webp`: **Concrete 034 by ambientCG.com (CC0)** — https://ambientcg.com/view?id=Concrete034\n\n'
                'Licence: CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) — no credit is required; these are courtesy lines.\n'
                'Built by `scripts/build-sideways-assets.py` from the owner\'s delivery (`Downloads\\grok\\sideways\\textures\\`): resized 1024 → 512 / 256, the\n'
                'asphalt\'s roughness packed into its colour picture\'s alpha. The concrete\'s roughness map is not shipped.\n')
    # the models' CREDITS.md: the car's lines stay; the Kenney lines are written once
    cp = os.path.join(MODELS, 'CREDITS.md')
    txt = open(cp, encoding='utf-8').read()
    if 'Kenney' not in txt:
        with open(cp, 'w', encoding='utf-8', newline='\n') as f:
            f.write(txt.rstrip('\n') + '\n\n## The street lamp + the chevron sign\'s frame (P2B)\n\n'
                    '`lamp.glb` (Kenney "City Kit (Roads)" light-curved) · `sign.glb` (Kenney "City Kit (Roads)" sign-highway-wide): **Kenney (www.kenney.nl), CC0** —\n'
                    'https://kenney.nl/assets/city-kit-roads. CC0 1.0: no credit is required; a courtesy line. The files are the owner\'s delivery byte for\n'
                    'byte (`Downloads\\grok\\sideways\\models\\`); the chevrons on the sign\'s face are drawn by the game.\n')


WORLD = os.path.join(ROOT, 'assets', 'sideways', 'world')
TITLE = os.path.join(ROOT, 'assets', 'sideways', 'title')
# (the faces, best first — the delivery's own ranking: the flamingo reads best small)
BOARDS = [('look/billboards/billboard-3-chrome-flamingo.jpg', 'the chrome flamingo'), ('look/billboards/billboard-1-neon-palm.jpg', 'the neon palm'), ('look/billboards/billboard-2-cocktail-glass.jpg', 'the cocktail glass')]
BOARD_W, BOARD_H = 640, 360
LOGO = 'title/v3/title-4-drift.png'
LOGO_PAD, LOGO_RIM = 18, 10


def world():
    os.makedirs(WORLD, exist_ok=True); os.makedirs(TITLE, exist_ok=True)
    # THE BILLBOARD's model: byte for byte
    rel = 'models/billboard-kenney-billboard-blankface.glb'
    src = art_src.need(os.path.join(SRC, *rel.split('/')))
    b = open(src, 'rb').read()
    assert struct.unpack_from('<I', b, 0)[0] == 0x46546c67, f'{rel}: not a GLB'
    j = json.loads(b[20:20 + struct.unpack_from('<I', b, 12)[0]].decode('utf8'))
    tris = sum(j['accessors'][p['indices']]['count'] for m in j['meshes'] for p in m['primitives']) // 3
    mats = [m.get('name') for m in j['materials']]
    assert 'tankco' in mats, f'{rel}: its face material ("tankco") is gone — {mats}'
    shutil.copyfile(src, os.path.join(MODELS, 'billboard.glb'))
    print(f'  {rel} → assets/sideways/models/billboard.glb  {len(b)} bytes, byte for byte · {tris} triangles · materials {", ".join(mats)} (the face = "tankco": the view draws the game\'s own picture in front of it)')
    # THE FACES: three pictures, one over the other (640 x 360 each — a face is drawn ~70 pt wide on a phone, ~210 px at 3x; never upscaled)
    atlas = Image.new('RGB', (BOARD_W, BOARD_H * len(BOARDS)))
    for i, (rel, name) in enumerate(BOARDS):
        im = Image.open(art_src.need(os.path.join(SRC, *rel.split('/')))).convert('RGB')
        assert im.size == (1280, 720), f'{rel}: {im.size}'
        atlas.paste(im.resize((BOARD_W, BOARD_H), Image.LANCZOS), (0, i * BOARD_H))
        print(f'    face {i}: {name} ({rel}) 1280 × 720 → {BOARD_W} × {BOARD_H}')
    out = os.path.join(WORLD, 'boards.webp')
    atlas.save(out, 'WEBP', quality=88, method=6, use_sharp_yuv=True)
    print(f'  the billboards\' faces → {os.path.relpath(out, ROOT)}  {atlas.size[0]} × {atlas.size[1]}  {kb(out)}')
    # THE LOGO: cropped to the word + its trails, its own size, still on pure black
    im = Image.open(art_src.need(os.path.join(SRC, *LOGO.split('/')))).convert('RGB')
    assert im.size == (1280, 720), f'{LOGO}: {im.size}'
    a = np.asarray(im)
    assert int(a[0, 0].max()) == 0 and int(a[-1, -1].max()) == 0 and int(a[0, -1].max()) == 0 and int(a[-1, 0].max()) == 0, f'{LOGO}: its corners are not pure black'
    ys, xs = np.where(a.max(axis=2) >= 4)                      # (the word + its trails; the delivery's JPEG leaves 1 – 3 levels of noise far outside them)
    x0, y0, x1, y1 = max(0, int(xs.min()) - LOGO_PAD), max(0, int(ys.min()) - LOGO_PAD), min(1280, int(xs.max()) + 1 + LOGO_PAD), min(720, int(ys.max()) + 1 + LOGO_PAD)
    cut = a[y0:y1, x0:x1].astype(np.float32)
    # the outer rim runs to EXACT black (the JPEG's noise there is 1 – 3 levels: a blend would still draw the crop's edge on a pale sky)
    hh, ww = cut.shape[:2]
    ramp = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / LOGO_RIM, 0, 1)
    was = float(np.concatenate([cut[:LOGO_RIM].ravel(), cut[-LOGO_RIM:].ravel(), cut[:, :LOGO_RIM].ravel(), cut[:, -LOGO_RIM:].ravel()]).max())
    cut = cut * ramp(hh)[:, None, None] * ramp(ww)[None, :, None]
    logo = Image.fromarray(np.clip(np.round(cut), 0, 255).astype(np.uint8), 'RGB')
    out = os.path.join(TITLE, 'logo.webp')
    logo.save(out, 'WEBP', lossless=True, quality=100, method=6)
    bk = np.asarray(Image.open(out).convert('RGB'))
    assert bk.shape == (hh, ww, 3) and int(np.abs(bk.astype(int) - np.asarray(logo).astype(int)).max()) == 0, 'the logo did not come back as it was saved'
    rim = max(int(bk[0].max()), int(bk[-1].max()), int(bk[:, 0].max()), int(bk[:, -1].max()))
    assert rim == 0, f'the logo\'s outer rim is not black ({rim}) — it would draw a box'
    print(f'  {LOGO} → {os.path.relpath(out, ROOT)}  cropped to x {x0} … {x1}, y {y0} … {y1} = {ww} × {hh} (its own size — never resized), lossless, {kb(out)} · still on pure black; the rim (the JPEG\'s noise there: {was:.0f} levels at the most) runs to 0')
    with open(os.path.join(WORLD, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the world (P2C)\n\n'
                '- `boards.webp` — THE BILLBOARDS\' three faces (the chrome flamingo · the neon palm · the cocktail glass): **billboard art made with Grok for this game**.\n'
                '  No licence needed, no credit required (the delivery: `Downloads\\grok\\sideways\\look\\billboards\\` + its `notes.txt`).\n'
                '- The billboard\'s frame is `assets/sideways/models/billboard.glb` — Kenney (www.kenney.nl), CC0 (see `assets/sideways/models/CREDITS.md`).\n'
                '- THE BRIDGE + THE TOWERS THROUGH THE CLOUDS are built in code (`js/games/sideways/world.js`); the bridge\'s look target is the owner\'s two\n'
                '  approved paintings (`Downloads\\grok\\sideways\\look\\bridge\\` — bridge concept art made with Grok for this game; reference only, not shipped).\n\n'
                'Built by `scripts/build-sideways-assets.py --only=world`.\n')
    with open(os.path.join(TITLE, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the title (P2C)\n\n'
                '`logo.webp` — THE LOGO "DRIFT" (the owner\'s pick, Dec 4): **title art made with Grok for this game**. No licence needed, no credit required\n'
                '(the delivery: `Downloads\\grok\\sideways\\title\\v3\\title-4-drift.png` + its `notes.txt`).\n\n'
                'Cropped to the word + its speed trails at its own size (never resized), still on pure black — the view draws it with a blend that\n'
                'makes the black vanish (`js/games/sideways/view.js` "THE TITLE"). Built by `scripts/build-sideways-assets.py --only=world`.\n')
    cp = os.path.join(MODELS, 'CREDITS.md')
    txt = open(cp, encoding='utf-8').read()
    if 'billboard.glb' not in txt:
        with open(cp, 'w', encoding='utf-8', newline='\n') as f:
            f.write(txt.rstrip('\n') + '\n\n## The billboard\'s frame (P2C)\n\n'
                    '`billboard.glb` (Kenney "Racing Kit" billboard — its banner blanked in the delivery): **Kenney (www.kenney.nl), CC0** —\n'
                    'https://kenney.nl/assets/racing-kit. CC0 1.0: no credit is required; a courtesy line. The file is the owner\'s delivery byte for byte\n'
                    '(`Downloads\\grok\\sideways\\models\\billboard-kenney-billboard-blankface.glb`); the pictures on its face are the game\'s (`assets/sideways/world/`).\n')


ALONE = ('road', 'world')
if ONLY is not None and not (want('sky') and want('clouds')) and not all(o in ALONE for o in ONLY):
    sys.exit('sky-data.js is written from BOTH steps: run the script whole (no --only), or with --only=sky,clouds — or --only=road / --only=world')
if want('road'):
    print('THE ROAD: the textures + the lamp + the sign'); road()
    rt = sum(os.path.getsize(os.path.join(ROAD, f)) for f in os.listdir(ROAD) if f.endswith('.webp'))
    print(f'assets/sideways/road: {rt / 1024:.0f} KB in all')
if want('world'):
    print('THE WORLD (P2C): the billboard + its faces, the title'); world()
if ONLY is not None and all(o in ALONE for o in ONLY):
    sys.exit(0)
print('THE 8 SKY STAGES'); S = sky()
print('THE CLOUDS'); C = clouds()
credits(); write_data(S, C)
total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith('.webp'))
print(f'assets/sideways/sky: {total / 1024:.0f} KB in all (a look downloads its own four stages + the clouds)')
