#!/usr/bin/env python3
"""SIDEWAYS P2A + P2B + P2C + P3A — THE FILES IN (docs/sideways.md "THE ASSETS"): COPIES the owner's delivered pictures into the repo, small. The originals
(Downloads\\grok\\sideways\\ by default) are only READ — never moved, renamed or edited. FREEFALL's pattern (build-freefall-assets.py).

    python -P -E scripts/build-sideways-assets.py [source folder] [--only=sky,clouds,road,title,fx,audio,music]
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
  THE TITLE (P2C) → assets/sideways/title/logo.webp — THE LOGO "DRIFT" (title\\v3\\title-4-drift.png, made with
        Grok for this game): CROPPED to the word + its speed trails, AT ITS OWN SIZE (never resized), STILL ON PURE BLACK (the view
        draws it so the black vanishes — never keyed here); its outer rim is checked to be black.
        (P2C's BILLBOARDS — the Kenney frame + the three faces — are gone: the owner, Dec 4, "they look dumb". The step was `world`.)
  THE FIRE (P3A) → assets/sideways/fx/fx.webp — fx\\particles\\kenney_particle-pack.zip (Kenney's Particle Pack 1.1, CC0 — its
        License.txt is read and must say so; the zip is only READ, never unpacked on disk): ONLY the twelve sprites the effects use
        (FX below — two exhaust flames, a flame wisp, the hot speckle, two smokes, a soft dot, a glint, a streak, a ring, a burst, the
        shards), each 512 → 256 px, in ONE grey atlas 1024 x 768 (4 x 3 cells; a sprite's light IS its alpha — FREEFALL's rule).
        js/games/sideways/fx.js names the cells in this order (a unit test holds the two lists together).
  THE SOUND (P3B) → assets/sideways/audio/*.mp3 — sounds\\ + fx\\sounds\\ (their notes.txt: CC0 but two CC BY 4.0 — backfire-4,
        pop-ups): decoded through the imageio-ffmpeg package's own ffmpeg (pip install imageio-ffmpeg — the build machine has none on
        its PATH), cut, loudness-matched, saved as MP3 (the site's audio format). The loops are saved PADDED (any window of the loop's
        length is seamless: no click whatever a browser's MP3 decoder does with the lead-in); the four backfires matched (THE BIG
        BANG 3 dB over); rail-hit tamed; GEAR UP (P4A) = the delivery's car sounds, kept as delivered. js/games/sideways/sound-data.js
        is GENERATED (seconds, loops, levels) · assets/sideways/audio/CREDITS.md.
"""
import sys, os, io, json, shutil, struct, zipfile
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
FXDIR = os.path.join(ROOT, 'assets', 'sideways', 'fx')
# THE FIRE's sprites, in the atlas's order (js/games/sideways/fx.js CELLS reads them by index — tests/sideways-fx.test.mjs holds the two together)
FX = ['muzzle_02', 'muzzle_04', 'flame_01', 'fire_01', 'smoke_07', 'smoke_04', 'circle_05', 'star_07', 'trace_07', 'circle_02', 'scorch_01', 'dirt_01']
FX_PX, FX_COLS = 256, 4
LOGO = 'title/v3/title-4-drift.png'
LOGO_PAD, LOGO_RIM = 18, 10
END_LOGO_W = (780, 1170)   # (P5B — the end screen's keyed logo: js/games/sideways/endscreen.js END_LOGO)


def title():
    os.makedirs(TITLE, exist_ok=True)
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
    with open(os.path.join(TITLE, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the title (P2C)\n\n'
                '`logo.webp` — THE LOGO "DRIFT" (the owner\'s pick, Dec 4): **title art made with Grok for this game**. No licence needed, no credit required\n'
                '(the delivery: `Downloads\\grok\\sideways\\title\\v3\\title-4-drift.png` + its `notes.txt`).\n\n'
                'Cropped to the word + its speed trails at its own size (never resized), still on pure black — the view draws it with a blend that\n'
                'makes the black vanish (`js/games/sideways/view.js` "THE TITLE"). Built by `scripts/build-sideways-assets.py --only=title`.\n\n'
                '`logo-end-780.webp` · `logo-end-1170.webp` (P5B) — the same crop KEYED off its black (an alpha channel), resized: THE END SCREEN\'s\n'
                'logo over the dimmed scene, as FREEFALL\'s lettering (`js/games/sideways/endscreen.js`).\n')
    # P5B — THE END SCREEN's LOGO (FREEFALL's way: its lettering on NOTHING, over the dimmed scene — never a dark plate): the same crop KEYED
    # off its black (alpha = the brightest channel, the colour un-premultiplied: over a dark scene it reads as the screen blend does), resized
    # premultiplied (no dark fringe), at the two widths of FREEFALL's srcset (780 for a 2x phone, 1170 for a 3x)
    pre = np.asarray(logo).astype(np.float32) / 255.0
    alpha = pre.max(axis=2)
    for w in END_LOGO_W:
        h = round(hh * w / ww)
        sz = lambda m: np.asarray(Image.fromarray(np.round(m * 255).astype(np.uint8), 'L').resize((w, h), Image.LANCZOS)).astype(np.float32) / 255.0
        rgbp = np.stack([sz(pre[..., c]) for c in range(3)], axis=2)
        a = sz(alpha)
        rgb = np.clip(rgbp / np.maximum(a, 1e-4)[..., None], 0, 1)
        rgba = np.concatenate([rgb, a[..., None]], axis=2)
        rgba[a < 1.5 / 255] = 0
        o = os.path.join(TITLE, f'logo-end-{w}.webp')
        Image.fromarray(np.round(rgba * 255).astype(np.uint8), 'RGBA').save(o, 'WEBP', quality=90, alpha_quality=100, method=6)
        rim = np.asarray(Image.open(o).convert('RGBA'))[..., 3]
        assert max(int(rim[0].max()), int(rim[-1].max()), int(rim[:, 0].max()), int(rim[:, -1].max())) <= 2, f'{o}: its rim is not clear (it would draw a box)'
        print(f'  -> {os.path.relpath(o, ROOT)}  {w} x {h}, keyed off its black (alpha), {kb(o)}')


def fx():
    os.makedirs(FXDIR, exist_ok=True)
    zp = art_src.need(os.path.join(SRC, 'fx', 'particles', 'kenney_particle-pack.zip'))
    z = zipfile.ZipFile(zp)                                   # (read in memory: the owner's zip is never unpacked, moved or edited)
    lic = z.read('License.txt').decode('utf-8', 'replace')
    assert 'Creative Commons Zero' in lic and 'Particle Pack' in lic, 'the pack is Kenney\'s Particle Pack, CC0'
    rows = (len(FX) + FX_COLS - 1) // FX_COLS
    atlas = Image.new('L', (FX_PX * FX_COLS, FX_PX * rows), 0)
    for i, name in enumerate(FX):
        im = Image.open(io.BytesIO(z.read(f'PNG (Transparent)/{name}.png'))).convert('RGBA')
        a = np.asarray(im, np.float32) / 255
        light = a[..., 3] * (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])   # (white sprites on a clear ground: the light IS the alpha)
        g = Image.fromarray(np.uint8(np.clip(light / max(1e-6, light.max()), 0, 1) * 255), 'L').resize((FX_PX, FX_PX), Image.LANCZOS)
        ga = np.asarray(g)
        rim = max(int(ga[0].max()), int(ga[-1].max()), int(ga[:, 0].max()), int(ga[:, -1].max()))
        atlas.paste(g, ((i % FX_COLS) * FX_PX, (i // FX_COLS) * FX_PX))
        print(f'  kenney_particle-pack.zip : PNG (Transparent)/{name}.png ({im.size[0]} px) → cell {i} · {(ga > 12).mean() * 100:.0f} % of its cell lit · its rim {rim}')
    out = os.path.join(FXDIR, 'fx.webp')
    atlas.convert('RGB').save(out, 'WEBP', quality=84, method=6)
    print(f'  → {os.path.relpath(out, ROOT)}  {kb(out)}  ({atlas.size[0]} × {atlas.size[1]}, {FX_COLS} × {rows} cells of {FX_PX})')
    with open(os.path.join(FXDIR, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the fire (P3A)\n\n'
                "`fx.webp` — THE FIRE's sprites (the backfire flames, the tyre smoke, the sparks, the embers, the rings, the crash): `" + '`, `'.join(FX) + '`\n'
                'from **Particle Pack (1.1)** by Kenney Vleugels (Kenney.nl / www.kenney.nl), **Creative Commons Zero (CC0 1.0)** —\n'
                'http://creativecommons.org/publicdomain/zero/1.0/. CC0: no credit is required; a courtesy line (it is on the lab\'s panel too — a `.md` never ships).\n'
                'Twelve of its sprites, greyscale (a sprite\'s light is its alpha), 256 px each, in one atlas of 4 × 3 cells.\n\n'
                'The delivery: `Downloads\\grok\\sideways\\fx\\particles\\kenney_particle-pack.zip` (only read). Built by `scripts/build-sideways-assets.py --only=fx`.\n')


# ---- THE SOUND (P3B — docs/sideways.md "THE SOUND"): the owner's delivered MP3s (sounds\ + fx\sounds\ — only READ) → assets/sideways/audio/
#   decoded through ffmpeg (the imageio-ffmpeg package's own binary: the build machine has no ffmpeg on its PATH), worked on as numbers,
#   saved as MP3 (the site's audio format — mono 44.1 kHz 96 kbps; GEAR UP's two keep their stereo, 128 kbps).
#   A LOOP is saved PADDED: [its last PAD seconds][the loop][its first PAD seconds] — ANY window of the loop's own length inside the file is
#   the seamless loop, so the player's loop points (LOOP_AT … + the length) hold whatever lead-in a browser's MP3 decoder leaves or trims.
#   LOUDNESS: the K-weighted level of a sound's loudest 100 ms (`loud`) + the same through A PHONE's SPEAKER (`phone`: nothing under ≈ 350 Hz).
#   THE FOUR BACKFIRES are matched on it (3 + 4 arrive 8 – 10 dB quieter than 1); THE BIG BANG (2) is 3 dB over them.
#   RAIL-HIT (clipped in its original): gain down, a gentle low-pass, a soft limiter — a heavy clang, never crackly.
#   GEAR UP (P4A): the delivery's gearup-v2 car sounds (an upshift x2 + a turbo blow-off, CC0, -18 LUFS) — kept as delivered (mono);
#   THE MIX (sounds.js) puts them UNDER the engine. P3B's synth take + its reversed twin are gone.
#   js/games/sideways/sound-data.js — GENERATED: each file's seconds, its loop, its levels.
AUDIO = os.path.join(ROOT, 'assets', 'sideways', 'audio')
SOUND_DATA = os.path.join(ROOT, 'js', 'games', 'sideways', 'sound-data.js')
SR = 44100
LOOP_PAD, LOOP_AT = 0.2, 0.15
CC0 = 'CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/)'
# out name → (the delivery's file, what it is, its credit line)
SND = [
    ('engine-loop', 'sounds/sfx-engine-loop.mp3', 'THE ENGINE (a loop)', f'"car rev.wav" by erik90 (https://freesound.org/people/erik90/sounds/181460/) — {CC0}'),
    ('screech-loop', 'sounds/sfx-drift-screech-loop.mp3', 'THE DRIFT SCREECH (a loop)', f'"Chrysler LHS tire squeal 04 (04-25-2009).wav" by audible-edge (https://freesound.org/people/audible-edge/sounds/71739/) — {CC0}'),
    ('grip-chirp', 'sounds/sfx-grip-chirp.mp3', 'THE GRIP CHIRP', f'"tire_skid_02" by loganzsound (https://freesound.org/people/loganzsound/sounds/774265/) — {CC0}'),
    ('corner-blip', 'sounds/sfx-corner-blip.mp3', 'A CORNER CLEARED (+ PERFECT\'s shimmer, pitched up + layered)', f'made for this game (synthesised) — {CC0}'),
    ('crash-b', 'sounds/sfx-crash.mp3', 'THE CRASH\'s glass, take B (`?crash=b`)', f'"car crash long 1" by Logicogonist (https://freesound.org/people/Logicogonist/sounds/807437/) — {CC0}'),
    ('fall', 'sounds/sfx-fall.mp3', 'THE FALL (the whoosh)', f'"FallingWhoosh3" by Huglex (https://freesound.org/people/Huglex/sounds/842984/) — {CC0}'),
    ('splash', 'sounds/sfx-fall.mp3', 'THE SPLASH far below', f'"Big Water Splash" by qubodup (https://freesound.org/people/qubodup/sounds/442773/) — {CC0}; slowed, low-passed, echoed in the delivery'),
    ('backfire-1', 'fx/sounds/backfire-1-v2.mp3', 'A BACKFIRE POP', f'"S012_Engine_Backfire_Mono.wav" by Pól (https://freesound.org/people/Pól/sounds/385935/) — {CC0}'),
    ('backfire-2', 'fx/sounds/backfire-2-v2.mp3', 'THE BIG BANG', f'"BACKFIRE.ogg" by CeebFrack (https://freesound.org/people/CeebFrack/sounds/105351/) — {CC0}'),
    ('backfire-3', 'fx/sounds/backfire-3.mp3', 'A SMALL TRAILING POP', f'"Car Antilag (No cleanup, 32float)" by modusmogulus (https://freesound.org/people/modusmogulus/sounds/797835/) — {CC0}'),
    ('backfire-4', 'fx/sounds/backfire-4.mp3', 'A BACKFIRE POP', '"car pass by - afterfire crackle-tune crackle map anti-lag street - Chr. Huygensweg ‘s-Hertogenbosch -Netherlands 1025 am 261002_00036" by klankbeeld (https://freesound.org/people/klankbeeld/sounds/873008/) — **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/); cut to one pop, levelled'),
    # P4A — GEAR UP = CAR SOUNDS (the owner: the synth "whoomph" was loud + out of place): fx\sounds\gearup-v2\ (its notes.txt — CC0)
    ('gear-shift', 'fx/sounds/gearup-v2/upshift.mp3', 'GEAR UP — the upshift (the default)', f'"G13.2-02-Sports Cars Race.wav" by craigsmith (https://freesound.org/people/craigsmith/sounds/438060/) — {CC0}; cut 12.30 – 14.10 s in the delivery'),
    ('gear-shift-b', 'fx/sounds/gearup-v2/upshift-b.mp3', 'GEAR UP — the other upshift (`?gear=shift-b`)', f'"Car Acceleration Drive By.wav" by alexftw123 (https://freesound.org/people/alexftw123/sounds/152660/) — {CC0}; cut 1.40 – 3.10 s in the delivery'),
    ('gear-blowoff', 'fx/sounds/gearup-v2/blowoff.mp3', 'GEAR UP — the turbo blow-off (layered softly under the upshift; alone: `?gear=blowoff`)', f'"Turbo Spooling and Blow Off.WAV" by EwanPenman11 (https://freesound.org/people/EwanPenman11/sounds/659544/) — {CC0}; cut 0.00 – 0.95 s in the delivery'),
    ('pop-ups', 'fx/sounds/pop-ups-v2.mp3', 'THE POP-UP HEADLIGHTS', '"Pop up headlights.mp3" by TurboTheSergal (https://freesound.org/people/TurboTheSergal/sounds/523355/) — **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/); trimmed, levelled'),
    ('rail-hit', 'fx/sounds/rail-hit-v2.mp3', 'THE CRASH\'s clang', f'"S021_Metal_Impact_Mono.wav" by Pól (https://freesound.org/people/Pól/sounds/385937/) — {CC0}; tamed (its original is clipped)'),
    ('scrape-loop', 'fx/sounds/scrape-v2.mp3', 'THE SCRAPE (a loop of exactly 1.700 s)', f'"S023_Metal_Rail_Scrape_Mono.wav" by Pól (https://freesound.org/people/Pól/sounds/385939/) — {CC0}'),
    # P4C — TRAFFIC: the car crash (the delivery's fx/sounds/traffic/ — its README.txt: CC0) + three cut from the repo's own (re-cut here:
    # short, mono, loudness-matched to THE MIX — their credits are their games' CREDITS.md lines, repeated)
    ('car-crash', 'fx/sounds/traffic/car-crash.mp3', "HIT A CAR (P4C — a car into a car: different from the barrier's clang)", f'"Car Crash_EXT.wav" by PauliusI (https://freesound.org/people/PauliusI/sounds/346299/) — {CC0}; cut 3.62 – 5.00 s in the delivery (its original clips at the punch — turned down, the shape kept)'),
    ('near-whoosh', 'repo:audio/freefall/whoosh.mp3', "THE NEAR MISS (P4C — FREEFALL's whoosh, up 3 semitones)", f'"Whoosh - Weighted string - Airy whistle" by Sadiquecat (https://freesound.org/s/855733/) — {CC0}'),
    ('horn', 'repo:audio/jaywalk/horn.mp3', "THE NEAR MISS's horn — a car's (P4C — JAYWALK's, shortened)", f'"JM_TRANSPORT_EXT_Horn-01A-Car_Short_Mini-Countryman" by Julien_Matthey (https://freesound.org/people/Julien_Matthey/sounds/436589/) — {CC0}'),
    # 7A — JUMPS: the launch = FREEFALL's whoosh read 4 semitones DOWN (a heavier, longer rush — a car leaving the deck); the touchdown = the
    # delivery's fx/sounds/jump/ (its README.txt): the pick (Pól, CC0) + the backup behind `?landing=b` (JustInvoke, **CC BY 4.0** — credited
    # on the served pages while it ships: js/ui/credits.js + the lab), both matched to ONE level under the soft limiter (they came ~3 dB apart)
    ('jump-whoosh', 'repo:audio/freefall/whoosh.mp3', "THE JUMP's launch (7A — FREEFALL's whoosh, down 4 semitones)", f'"Whoosh - Weighted string - Airy whistle" by Sadiquecat (https://freesound.org/s/855733/) — {CC0}'),
    ('landing', 'fx/sounds/jump/landing.mp3', "THE JUMP's touchdown (7A — the pick)", f'"S019_Landing_Impact_Mono.wav" by Pól (https://freesound.org/people/P%C3%B3l/sounds/385933/) — {CC0}; cut 0.085 – 0.600 s in the delivery'),
    ('landing-b', 'fx/sounds/jump/landing-b.mp3', "THE JUMP's touchdown, take B (`?landing=b`)", '"Car Land/Hit" by JustInvoke (https://freesound.org/people/JustInvoke/sounds/446135/) — **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/); cut 0.010 s – the end in the delivery, levelled'),
    # 7B — THE COP CHASE: the delivery's fx/sounds/cop/ (its README.txt — five Freesound originals, all CC0): the WHOOP as the cop lights up
    # (the pick · `?whoop=b`), THE SIREN (a seamless wail loop — decoded gapless by ffmpeg, then PADDED like every loop of the game: the
    # player's loop window never hears the MP3's lead-in), the siren FADING at the bridge (`?sirenfade=1` — the owner judges it by ear)
    ('whoop', 'fx/sounds/cop/whoop.mp3', "THE COP CHASE — the WHOOP as the cop lights up (7B — the pick)", f'"MISC_Police_Siren_Various_Stationary_001.wav" by conleec (https://freesound.org/people/conleec/sounds/159754/) — {CC0}; cut 5.597 – 6.320 s in the delivery'),
    ('whoop-b', 'fx/sounds/cop/whoop-b.mp3', "THE COP CHASE — the whoop, take B (`?whoop=b`)", f'"police2.wav" by guitarguy1985 (https://freesound.org/people/guitarguy1985/sounds/70938/) — {CC0}; cut 0.297 – 1.250 s in the delivery'),
    ('siren-loop', 'fx/sounds/cop/siren-loop.mp3', "THE COP CHASE — THE SIREN (a loop: one wail, 4.802 s)", f'"MISC_Police_Siren_Wailer_Static_001.wav" by conleec (https://freesound.org/people/conleec/sounds/159753/) — {CC0}; cut 4.540 – 9.342 s in the delivery'),
    ('siren-fade', 'fx/sounds/cop/siren-fade.mp3', "THE COP CHASE — the siren fading at the bridge (`?sirenfade=1`)", f'"MISC_Police_Siren_Start_Away_001.wav" by conleec (https://freesound.org/people/conleec/sounds/159750/) — {CC0}; cut 4.6 – 6.6 s + a 350 Hz high-pass in the delivery'),
    # v12 — THE SHAKE: THE WRECK behind you (the owner's delivery for THE LATE GAME — Downloads\\NEON\\sideways-v12\\, its credits-v2.txt: a
    # car-crash foley hit + an 8-bit boom 0.2 s later, mixed for this brief, both sources CC0; the v2 mixes — credits-v2.txt names them without "-v2")
    ('cop-wreck', 'neon:sideways-v12/cop-wreck-v2.wav', "THE WRECK — the cop slams into the car you threaded (v12 — the pick)", f'a mix of "Car Crash" by squareal (https://freesound.org/people/squareal/sounds/237375/ — cut 0.39 – 1.30 s) + "sfx_exp_medium5" by Juhani Junkala (SubspaceAudio), 512 Sound Effects (8-bit style) (https://opengameart.org/content/512-sound-effects-8-bit-style) — both {CC0}; the delivery\'s v2 mix, levelled'),
    ('cop-wreck-b', 'neon:sideways-v12/cop-wreck-b-v2.wav', "THE WRECK, take B (`?wreck=b`)", f'a mix of "Car Crash" by squareal (https://freesound.org/people/squareal/sounds/237375/) + "sfx_exp_short_hard5" by Juhani Junkala (SubspaceAudio), 512 Sound Effects (8-bit style) (https://opengameart.org/content/512-sound-effects-8-bit-style) — both {CC0}; the delivery\'s v2 mix, levelled'),
    # v13 — GOLD GEMS + SMART TRAFFIC (the owner's delivery Downloads\\NEON\\sideways-v13\\, its credits.txt): THE GEM's chime (the pick, CC0 ·
    # `?gem=b` its backup, **CC BY 4.0** — it ships for the switch: credited) + THE AIR BRAKE (BOTH takes, played in turn at random — the second
    # **CC BY 4.0**, credited)
    ('gem-pickup', 'neon:sideways-v13/gem-pickup.wav', "GOLD GEMS — the grab's chime (v13 — the pick; a tiny pitch change a grab)", f'"Gem Sparkle" by Qvantor (https://freesound.org/s/878614/) — {CC0}; trimmed, levelled (the delivery measured it at −9.1 LUFS: brought well down)'),
    ('gem-pickup-b', 'neon:sideways-v13/gem-pickup-b.wav', "GOLD GEMS — the chime, take B (`?gem=b`)", '"UI Reward Sparkle V02" by zenosounds (https://freesound.org/s/885421/) — **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/); trimmed and level-adjusted'),
    ('air-brake', 'neon:sideways-v13/semi-airbrake.wav', "SMART TRAFFIC — a semi's AIR BRAKE (v13 — one of the two takes, in turn at random)", f'"VEHCnst_Street Construction Cement Mixer Truck Air Brake_Usi Pro AB_RambleRecordings_001" by buzkill (https://freesound.org/s/825460/) — {CC0}; cut, high-pass filtered, levelled'),
    ('air-brake-b', 'neon:sideways-v13/semi-airbrake-b.wav', "SMART TRAFFIC — the AIR BRAKE's other take", '"Truck, air release." by SoundLover16 (https://freesound.org/s/511853/) — **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/); trimmed, high-pass filtered and level-adjusted'),
    # THE CARDS PASS (Dec 18) — THE BACKFIRES (the owner's delivery Downloads\\NEON\\sideways-backfire\\ — its credits.txt + one LICENSE.txt a file):
    # five ElevenLabs takes, ONE level (THE MIX sets them): BIG GEAR's double pop (#5 + #4) · a LONG drift's exit pop (#1 / #2 / #3, at random)
    ('bf-1', 'neon:sideways-backfire/backfire-1.wav', "THE BACKFIRES — a long drift's exit pop, take 1 (THE CARDS PASS)", "Backfires — made with ElevenLabs sound effects (commercial licence — the owner's own Starter plan, a paid subscription: no attribution required; credited all the same)"),
    ('bf-2', 'neon:sideways-backfire/backfire-2.wav', "THE BACKFIRES — a long drift's exit pop, take 2 (THE CARDS PASS)", "Backfires — made with ElevenLabs sound effects (commercial licence — the owner's own Starter plan, a paid subscription: no attribution required; credited all the same)"),
    ('bf-3', 'neon:sideways-backfire/backfire-3.wav', "THE BACKFIRES — a long drift's exit pop, take 3 (THE CARDS PASS)", "Backfires — made with ElevenLabs sound effects (commercial licence — the owner's own Starter plan, a paid subscription: no attribution required; credited all the same)"),
    ('bf-4', 'neon:sideways-backfire/backfire-4.wav', "THE BACKFIRES — BIG GEAR's double pop — the second (THE CARDS PASS)", "Backfires — made with ElevenLabs sound effects (commercial licence — the owner's own Starter plan, a paid subscription: no attribution required; credited all the same)"),
    ('bf-5', 'neon:sideways-backfire/backfire-5.wav', "THE BACKFIRES — BIG GEAR's double pop — the first (THE CARDS PASS)", "Backfires — made with ElevenLabs sound effects (commercial licence — the owner's own Starter plan, a paid subscription: no attribution required; credited all the same)"),
    ('horn-truck', 'repo:audio/jaywalk/truck-horn.mp3', "THE NEAR MISS's horn — the box truck's (P4C — JAYWALK's, its tail cut)", f'"Truck Horn" by Pierre SIBANARCO (BigSoundBank — https://bigsoundbank.com/truck-horn-s2721.html) — {CC0}'),
]
SCRAPE_LOOP_S = 1.7


def audio():
    import subprocess, hashlib
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    os.makedirs(AUDIO, exist_ok=True)

    def dec(rel, ch=1):
        p = os.path.join(ROOT, *rel[5:].split('/')) if rel.startswith('repo:') else art_src.need(os.path.join(os.path.dirname(art_src.ART_SRC), *rel[5:].split('/'))) if rel.startswith('neon:') else art_src.need(os.path.join(SRC, *rel.split('/')))
        r = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-i', p, '-map', '0:a:0', '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True)
        assert r.returncode == 0 and len(r.stdout) > 1000, f'ffmpeg could not read {rel}: {r.stderr[-200:]}'
        a = np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
        return a.reshape(-1, ch) if ch > 1 else a

    def enc(a, name, kbps=96):
        ch = 1 if a.ndim == 1 else a.shape[1]
        out = os.path.join(AUDIO, f'{name}.mp3')
        assert np.abs(a).max() <= 1.0, f'{name}: over full scale'
        r = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-ar', str(SR), '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', '-fflags', '+bitexact', out],
                           input=a.astype(np.float32).tobytes(), capture_output=True)
        assert r.returncode == 0, f'ffmpeg could not write {name}: {r.stderr[-200:]}'
        return out

    def biquad(kind, fc, q=0.7071, gain_db=0.0):
        A = 10 ** (gain_db / 40); w0 = 2 * np.pi * fc / SR; al = np.sin(w0) / (2 * q); c = np.cos(w0)
        if kind == 'hs':
            b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al)]
            a = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al]
        elif kind == 'peak':
            b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
        elif kind == 'lp':
            b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]
        else:  # hp
            b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
        return [x / a[0] for x in b], [x / a[0] for x in a]

    def filt(x, kind, fc, q=0.7071, gain_db=0.0):
        """one biquad over a mono signal (no scipy on the build machine: a plain loop — these are seconds of sound)"""
        if x.ndim > 1: return np.stack([filt(x[:, i], kind, fc, q, gain_db) for i in range(x.shape[1])], axis=1)
        (b0, b1, b2), (_, a1, a2) = biquad(kind, fc, q, gain_db)
        y = np.empty_like(x); x1 = x2 = y1 = y2 = 0.0
        for i, v in enumerate(x.tolist()):
            o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
            x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o
        return y

    mono = lambda x: x if x.ndim == 1 else x.mean(axis=1)

    def loud(x):
        """the K-weighted level (BS.1770's two filters) of the loudest 100 ms, dB"""
        y = filt(filt(mono(x), 'hs', 1681.97, 0.7072, 4.0), 'hp', 38.135, 0.5003)
        n = int(0.1 * SR)
        if len(y) <= n: return -0.691 + 10 * np.log10(np.mean(y ** 2) + 1e-12)
        c = np.concatenate([[0.0], np.cumsum(y ** 2)]); ms = (c[n:] - c[:-n]) / n
        return -0.691 + 10 * np.log10(ms.max() + 1e-12)

    # A PHONE's SPEAKER: nothing much under ≈ 350 Hz (a 4th-order high-pass), a little less on top
    phone = lambda x: loud(filt(filt(filt(mono(x), 'hp', 350, 0.54), 'hp', 350, 1.31), 'lp', 9000))
    soft = lambda x, top: top * np.tanh(x / top)                      # a soft limiter: never over `top`
    def fade(x, fin=0.0, fout=0.0):
        x = x.copy(); ni = int(fin * SR); no = int(fout * SR)
        sh = (lambda r: r) if x.ndim == 1 else (lambda r: r[:, None])
        if ni: x[:ni] *= sh(np.sin(np.linspace(0, np.pi / 2, ni)) ** 2)
        if no: x[-no:] *= sh(np.cos(np.linspace(0, np.pi / 2, no)) ** 2)
        return x
    def to_loud(x, target, top=0.89):
        """gain to the target loudness, the peaks held under `top` by the soft limiter (the gain is searched: the limiter takes some back)"""
        lo, hi = -30.0, 40.0
        for _ in range(22):
            g = (lo + hi) / 2
            if loud(soft(x * 10 ** (g / 20), top)) < target: lo = g
            else: hi = g
        return soft(x * 10 ** ((lo + hi) / 2 / 20), top)
    db = lambda v: 20 * np.log10(max(v, 1e-9))

    built, data = {}, {}
    def keep(name, x, kbps=96, **more):
        out = enc(x, name, kbps)
        data[name] = {'s': round(len(x) / SR, 4), 'loud': round(float(loud(x)), 1), 'phone': round(float(phone(x)), 1), 'peak': round(db(np.abs(x).max()), 1), **more}
        built[name] = out
        print(f'  → {os.path.relpath(out, ROOT)}  {os.path.getsize(out) / 1024:.1f} KB · {len(x) / SR:.3f} s · loud {data[name]["loud"]:.1f} dB · on a phone {data[name]["phone"]:.1f} dB · peak {data[name]["peak"]:.1f} dB{"".join(f" · {k} {v}" for k, v in more.items())}')

    def loop(name, rel, n_want=None, shape=None):
        a = dec(rel)
        if n_want is not None: assert abs(len(a) - n_want) <= 2, f'{rel}: the loop is {len(a)} samples, not {n_want}'; a = a[:n_want] if len(a) >= n_want else np.concatenate([a, a[:n_want - len(a)]])
        n = len(a)
        # THE SEAM, measured: the jump across the wrap against the sound's own typical step from sample to sample
        step = np.median(np.abs(np.diff(a))); jump = abs(a[0] - a[-1])
        lv = lambda s: db(np.sqrt(np.mean(s ** 2)))
        assert jump <= 6 * step + 1e-4, f'{rel}: a click at the loop point (jump {jump:.4f}, a typical step {step:.4f})'
        assert abs(lv(a[:int(0.04 * SR)]) - lv(a[-int(0.04 * SR):])) < 3.0, f'{rel}: the level steps at the loop point'
        if shape: a = shape(a, True)
        p = int(LOOP_PAD * SR)
        x = np.concatenate([a[-p:], a, a[:p]])
        if np.abs(x).max() > 0.89: x = x * (0.89 / np.abs(x).max())
        keep(name, x, loop=round(n / SR, 6), at=LOOP_AT)
        print(f'      its seam: a jump of {jump / max(step, 1e-9):.2f} typical steps · the level across it {lv(a[:int(0.04 * SR)]) - lv(a[-int(0.04 * SR):]):+.2f} dB · padded {LOOP_PAD} s either side')

    # the loops — the engine gets a little presence (its fundamental, 170 Hz, is under a phone's speaker: its harmonics carry it there)
    def wrap_filt(a, *f):
        """a filter over a LOOP: run over three laps, the middle one kept (the filter's memory is the loop's own)"""
        n = len(a); return filt(np.concatenate([a, a, a]), *f)[n:2 * n]
    loop('engine-loop', 'sounds/sfx-engine-loop.mp3', shape=lambda a, _: wrap_filt(wrap_filt(a, 'peak', 620, 0.8, 5.0), 'hp', 55, 0.7))
    loop('screech-loop', 'sounds/sfx-drift-screech-loop.mp3')
    loop('scrape-loop', 'fx/sounds/scrape-v2.mp3', n_want=int(round(SCRAPE_LOOP_S * SR)), shape=lambda a, _: wrap_filt(a, 'hp', 60, 0.7))
    assert data['scrape-loop']['loop'] == SCRAPE_LOOP_S, 'THE SCRAPE loops at exactly 1.700 s'

    # the one-shots, as delivered (a peak never over −1 dB)
    for name, rel in (('grip-chirp', 'sounds/sfx-grip-chirp.mp3'), ('corner-blip', 'sounds/sfx-corner-blip.mp3'), ('crash-b', 'sounds/sfx-crash.mp3')):
        a = dec(rel); keep(name, soft(a, 0.89) if np.abs(a).max() > 0.89 else a)
    keep('pop-ups', fade(soft(filt(dec('fx/sounds/pop-ups-v2.mp3'), 'hp', 70, 0.7), 0.89), 0.001, 0.02))

    # THE FALL + THE SPLASH: sfx-fall is a whoosh (0 … 1.5 s, building) and then a splash far below (from 1.5 s) — the game has an
    # event for each (`fall` ≈ 0.5 s after the crash, `splash` ≈ 0.8 s later): the whoosh's last 0.9 s (its loud end lands on the
    # splash) · the splash by itself
    f = dec('sounds/sfx-fall.mp3')
    assert abs(len(f) / SR - 3.0) < 0.02, 'sfx-fall is 3.0 s: the whoosh to 1.5 s, the splash from there'
    keep('fall', fade(f[int(0.6 * SR):int(1.53 * SR)], 0.1, 0.06))
    keep('splash', fade(f[int(1.5 * SR):], 0.004, 0.05))

    # THE BACKFIRES — loudness-matched (3 + 4 arrive much quieter); 1 starts with 0.2 s of exhaust rumble: cut to 6 ms before its pop,
    # so a pop's sound is ON its flame
    bf = {}
    for i in (1, 2, 3, 4):
        a = dec(f'fx/sounds/backfire-{i}{"-v2" if i < 3 else ""}.mp3')
        was = loud(a)
        on = int(np.argmax(np.abs(a) > 0.25 * np.abs(a).max()))
        cut = max(0, on - int(0.006 * SR))
        a = fade(a[cut:], 0.003 if cut else 0.0, 0.02)
        a = to_loud(a, -7.5 if i == 2 else -10.5)
        bf[i] = (was, cut / SR)
        keep(f'backfire-{i}', a)
        print(f'      it arrived at {was:.1f} dB{f" · {cut / SR * 1000:.0f} ms of lead-in cut" if cut else ""}')
    L = [data[f'backfire-{i}']['loud'] for i in (1, 3, 4)]
    assert max(L) - min(L) <= 0.6, f'the three pops are matched: {L}'
    assert 2.4 <= data['backfire-2']['loud'] - max(L) <= 3.6, 'THE BIG BANG is the loudest'

    # RAIL-HIT: clipped in its original (the delivery's notes) — gain down, a gentle low-pass, a soft limiter
    r = dec('fx/sounds/rail-hit-v2.mp3')
    r = soft(filt(r * 0.7, 'lp', 3000, 0.6), 0.72)
    keep('rail-hit', fade(r, 0.0, 0.03))

    # GEAR UP (P4A — the owner: the synth "whoomph" sounded loud + out of place) = CAR SOUNDS, the delivery's gearup-v2 (each at
    # −18 LUFS there, 5 ms faded in — cut by the delivery; NOT auditioned by anyone): kept AS DELIVERED, made mono (the site's sounds),
    # no level change here — THE MIX sets them UNDER the engine (sounds.js#MIX.gear · gearBlow). The old synth takes are gone.
    for nme, rel in (('gear-shift', 'fx/sounds/gearup-v2/upshift.mp3'), ('gear-shift-b', 'fx/sounds/gearup-v2/upshift-b.mp3'), ('gear-blowoff', 'fx/sounds/gearup-v2/blowoff.mp3')):
        x = dec(rel)
        keep(nme, fade(soft(x, 0.89) if np.abs(x).max() > 0.89 else x, 0.0, 0.02))   # (the blow-off's decode touches full scale: held under it)
    assert data['gear-shift']['loud'] < data['backfire-1']['loud'] - 3, 'the upshift arrives well under a pop (the old synth GEAR UP was ~9 LU over the delivery)'

    # P4C — TRAFFIC. HIT A CAR: the delivery's pick (its original clips at the punch: its README) — held under the soft limiter, matched
    # to the barrier's clang (both are THE crash's first sound). THE NEAR MISS: FREEFALL's whoosh read 3 semitones up (its samples taken as
    # if slower: higher + shorter — a car's pass), faded; the horns cut short (a toot, never a blare) — all three matched a little under a pop
    c = dec('fx/sounds/traffic/car-crash.mp3')
    keep('car-crash', fade(to_loud(c, -10.5), 0.003, 0.06))
    w = dec('repo:audio/freefall/whoosh.mp3')
    up = 2 ** (3 / 12)
    w = np.interp(np.arange(0, len(w) - 1, up), np.arange(len(w)), w)
    keep('near-whoosh', fade(to_loud(w, -13.0), 0.004, 0.05))
    # (JAYWALK NEW SOUNDS, Dec 24: audio/jaywalk/horn.mp3 is another sound now — SIDEWAYS keeps the old CC0 horn it was built from + its credit:
    #  before a re-run put the old file back for this step — git show e759b71c:audio/jaywalk/horn.mp3)
    hn = dec('repo:audio/jaywalk/horn.mp3')
    keep('horn', fade(to_loud(hn[:int(0.42 * SR)], -13.0), 0.004, 0.06))
    ht = dec('repo:audio/jaywalk/truck-horn.mp3')
    keep('horn-truck', fade(to_loud(ht[:int(0.62 * SR)], -12.5), 0.003, 0.12))
    assert data['near-whoosh']['s'] < 0.4 and data['horn']['s'] < 0.5 and data['horn-truck']['s'] < 0.7, "THE NEAR MISS's sounds are short"

    # 7A — JUMPS: the launch's whoosh (4 semitones down: slower + lower — a car leaving the deck), a touch under the near miss's; the two
    # touchdowns matched to ONE level (the README: 3 dB apart as delivered) under the soft limiter — a big thump, under the crash's clang
    j = dec('repo:audio/freefall/whoosh.mp3')
    dn = 2 ** (-4 / 12)
    j = np.interp(np.arange(0, len(j) - 1, dn), np.arange(len(j)), j)
    keep('jump-whoosh', fade(to_loud(j, -12.5), 0.004, 0.08))
    for nme, rel in (('landing', 'fx/sounds/jump/landing.mp3'), ('landing-b', 'fx/sounds/jump/landing-b.mp3')):
        x = dec(rel)
        keep(nme, fade(to_loud(x, -10.0), 0.0, 0.03))
    assert abs(data['landing']['loud'] - data['landing-b']['loud']) <= 0.6, 'the two touchdowns at one level'
    assert data['landing']['peak'] <= -0.9 and data['landing-b']['peak'] <= -0.9, 'the touchdowns never clip'

    # 7B — THE COP CHASE: the whoops matched to the near miss's level (a call, never a blare) · THE SIREN looped as delivered (−18 LUFS; its
    # seam proven by loop() — THE MIX sets it under the engine's moments) · the fade at the same level as the loop's
    for nme, rel in (('whoop', 'fx/sounds/cop/whoop.mp3'), ('whoop-b', 'fx/sounds/cop/whoop-b.mp3')):
        keep(nme, fade(to_loud(dec(rel), -12.0), 0.0, 0.02))
    assert abs(data['whoop']['loud'] - data['whoop-b']['loud']) <= 0.6, 'the two whoops at one level'
    loop('siren-loop', 'fx/sounds/cop/siren-loop.mp3', n_want=211754)
    keep('siren-fade', fade(to_loud(dec('fx/sounds/cop/siren-fade.mp3'), data['siren-loop']['loud']), 0.0, 0.1))

    # v12 — THE SHAKE: THE WRECK (the delivery: −13.3 LUFS · −1.0 dBFS peak, mono 44.1 kHz) — matched to HIT A CAR's crunch (−10.5) under the
    # soft limiter, both takes at ONE level: THE MIX sets them a few dB under your own crash (it is behind you — sounds.js#MIX.wreck)
    for nme, rel in (('cop-wreck', 'neon:sideways-v12/cop-wreck-v2.wav'), ('cop-wreck-b', 'neon:sideways-v12/cop-wreck-b-v2.wav')):
        keep(nme, fade(to_loud(dec(rel), data['car-crash']['loud']), 0.0, 0.04))
    assert abs(data['cop-wreck']['loud'] - data['cop-wreck-b']['loud']) <= 0.6, 'the two wrecks at one level'

    # v13 — THE GEM's chime: both takes at the near miss's whoosh level (the pick arrived at −9.1 LUFS — far too hot: brought down here, THE MIX
    # sets it under PERFECT's shimmer) · THE AIR BRAKE: both takes at ONE level (the pick arrived at −20.6 LUFS — brought up to the take B's)
    for nme, rel in (('gem-pickup', 'neon:sideways-v13/gem-pickup.wav'), ('gem-pickup-b', 'neon:sideways-v13/gem-pickup-b.wav')):
        keep(nme, fade(to_loud(dec(rel), data['near-whoosh']['loud']), 0.0, 0.03))
    assert abs(data['gem-pickup']['loud'] - data['gem-pickup-b']['loud']) <= 0.6, 'the two chimes at one level'
    for nme, rel in (('air-brake', 'neon:sideways-v13/semi-airbrake.wav'), ('air-brake-b', 'neon:sideways-v13/semi-airbrake-b.wav')):
        keep(nme, fade(to_loud(dec(rel), -14.0), 0.0, 0.05))
    assert abs(data['air-brake']['loud'] - data['air-brake-b']['loud']) <= 0.6, 'the two air brakes at one level'

    # THE CARDS PASS — THE BACKFIRES (ElevenLabs, 48 kHz stereo, −1.6 dBTP as delivered): the silence trimmed both ends (6 ms kept before the
    # bang — a pop's sound ON its flame; the tail cut where it falls 45 dB under the peak, faded), a small MID LIFT on #1 + #4 (+4 dB at
    # 2.4 kHz — they cut through a phone's speaker), all five matched to the old pops' level (−10.5: #1 + #3 arrived ~10 dB under #4 — lifted
    # by the match) under the soft limiter; mono 96 kbps (the game's own sound format)
    for i in (1, 2, 3, 4, 5):
        a = dec(f'neon:sideways-backfire/backfire-{i}.wav')
        was, pk = loud(a), np.abs(a).max()
        on = int(np.argmax(np.abs(a) > 0.25 * pk)); cut = max(0, on - int(0.006 * SR))
        env = np.convolve(np.abs(a), np.ones(int(0.01 * SR)) / int(0.01 * SR), mode='same')
        end = min(len(a), int(np.nonzero(env > pk * 10 ** (-45 / 20))[0][-1]) + int(0.02 * SR))
        a = a[cut:end]
        if i in (1, 4): a = filt(a, 'peak', 2400, 0.9, 4.0)
        a = fade(to_loud(a, -10.5), 0.002, 0.04)
        keep(f'bf-{i}', a)
        print(f'      it arrived at {was:.1f} dB · {cut / SR * 1000:.0f} ms of lead-in + {(end and (len(dec(f"neon:sideways-backfire/backfire-{i}.wav")) - end) / SR) or 0:.2f} s of tail cut')
    L = [data[f'bf-{i}']['loud'] for i in (1, 2, 3, 4, 5)]
    assert max(L) - min(L) <= 0.6, f'the five ElevenLabs backfires are matched: {L}'
    assert all(data[f'bf-{i}']['s'] <= 1.2 for i in (1, 2, 3, 4, 5)), 'a backfire is short'
    total = sum(os.path.getsize(p) for p in built.values())
    names = [s[0] for s in SND]
    assert sorted(names) == sorted(built), f'every sound of the list is built: {sorted(set(names) ^ set(built))}'
    # (THE STORM's four — rain-loop · rain-loop-b · thunder · thunder-b — are scripts/build-sideways-districts.py's own: never this list's)
    extra = [f for f in os.listdir(AUDIO) if f.endswith('.mp3') and f[:-4] not in built and f[:-4] not in ('rain-loop', 'rain-loop-b', 'thunder', 'thunder-b')]
    assert not extra, f'assets/sideways/audio holds files the list does not name: {extra}'
    with open(SOUND_DATA, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('// SIDEWAYS — THE SOUNDS\' NUMBERS (P3B — docs/sideways.md "THE SOUND"). GENERATED by scripts/build-sideways-assets.py --only=audio — never\n'
                 '// edited by hand. A file: `s` its seconds · `loop` a loop\'s own length (s) + `at` where the player\'s loop window starts (the file is the\n'
                 '// loop PADDED either side: any window of that length is the seamless loop) · `hit` (unused since P4A) ·\n'
                 '// `loud` the K-weighted level of its loudest 100 ms (dB) · `phone` the same through a phone\'s speaker (nothing under ≈ 350 Hz) · `peak` (dB).\n'
                 f'export const SOUND_REV = 1;\nexport const SOUND_KB = {total / 1024:.0f};\nexport const SOUND_DATA = Object.freeze({{\n')
        for nme in names:
            fh.write(f"  '{nme}': Object.freeze({json.dumps(data[nme])}),\n")
        fh.write('});\n')
    # (THE STORM's section — scripts/build-sideways-districts.py appends it — is kept as it stands: this build never drops another's credit)
    cpath = os.path.join(AUDIO, 'CREDITS.md')
    keep_tail = ''
    if os.path.exists(cpath):
        old = open(cpath, encoding='utf-8').read()
        k = old.find('\n## THE DISTRICTS')
        if k >= 0: keep_tail = old[k:]
    with open(cpath, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('# SIDEWAYS — the sounds (P3B)\n\n'
                 'Cut, levelled and saved as MP3 by `scripts/build-sideways-assets.py --only=audio` from the owner\'s delivery\n'
                 '(`Downloads\\grok\\sideways\\sounds\\` + `fx\\sounds\\` — only read; their `notes.txt` hold the full source notes).\n'
                 'The same lines are on the lab\'s panel (a `.md` never ships). **Two are CC BY 4.0 — attribution required.**\n\n'
                 '| file | what | from |\n| --- | --- | --- |\n')
        for nme, _, what, cr in SND:
            fh.write(f'| `{nme}.mp3` | {what} | {cr} |\n')
        fh.write('\nReused, not copied: FREEFALL\'s `audio/freefall/shatter.mp3` (THE CRASH\'s glass — its credit: `audio/freefall/CREDITS.md`) ·\n'
                 'JAYWALK\'s `audio/jaywalk/new-best.mp3` (YOUR BEST — `audio/jaywalk/CREDITS.md`). Not used: `sfx-speed-up.mp3`.\n')
        fh.write(keep_tail)
    print(f'assets/sideways/audio: {len(built)} files, {total / 1024:.0f} KB in all')


MUSIC_DIR = os.path.join(ROOT, 'audio', 'sideways')
MUSIC_DATA = os.path.join(ROOT, 'js', 'games', 'sideways', 'music-data.js')
MUSIC_SR, MUSIC_KBPS, MUSIC_PAD, MUSIC_LUFS = 32000, 128, 0.5, -16.0
# THE MUSIC (P5B — the owner's picks, Dec 6; Downloads\grok\sideways\music\README.txt): name, file, its PCM loop length (s — the README's:
# the MP3 container reports ~50 ms more), the extra gain (dB: the night tracks' hot master −0.5), the look, the credit line (served on the pages)
MUSIC = [
    ('night-drive', 'music/night-drive.mp3', 96.00, -0.5, 'night', '"Chillwave Nightdrive" by Bogart VGM (https://opengameart.org/content/chillwave-nightdrive), CC BY 3.0 — edited (trimmed, looped, normalised). Artist\'s page: https://www.facebook.com/BogartVGM/'),
    ('day-drive', 'music/day-drive.mp3', 96.97, 0.0, 'day', '"happy lofi day" by Tarush Singhal (https://opengameart.org/content/happy-lofi-day), CC0 1.0'),
]


def music():
    """THE MUSIC (P5B): each delivered loop → audio/sideways/<name>.mp3 — MONO at 32 kHz (a phone decodes the WHOLE song into memory to loop
    it on the exact sample: 12 MB for 96 s, where stereo at 48 kHz would hold 37), its loudness to MUSIC_LUFS (the night deck's level the
    game's mix was set against) + its own gain, then PADDED: the loop's last MUSIC_PAD s before it + its first MUSIC_PAD s after it, so ANY
    window of the loop's length inside the file is the seamless loop — a decoder's encoder-delay offset (Safari keeps ~25 ms the MP3 adds)
    can never make a gap (the game's padded-loop method — the sounds' own). → js/games/sideways/music-data.js (GENERATED)"""
    import subprocess, re
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    os.makedirs(MUSIC_DIR, exist_ok=True)

    def lufs(p):
        # (a path — or the PCM itself, piped: nothing is written beside the songs to measure them)
        pcm = None if isinstance(p, str) else p.astype(np.float32).tobytes()
        src_args = ['-i', p] if pcm is None else ['-f', 'f32le', '-ar', str(MUSIC_SR), '-ac', '1', '-i', '-']
        r = subprocess.run([ff, '-hide_banner', '-nostats', *src_args, '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=pcm, capture_output=True)
        s = r.stderr.decode('utf-8', 'replace'); s = s[s.rfind('Summary'):]
        i, tp = re.search(r'I:\s+(-?[\d.]+) LUFS', s), re.search(r'Peak:\s+(-?[\d.]+) dBFS', s)
        assert i, f'ffmpeg could not measure {p}'
        return float(i.group(1)), (float(tp.group(1)) if tp else 0.0)

    data, total = {}, 0
    for name, rel, loop_s, extra_db, look, credit in MUSIC:
        src = art_src.need(os.path.join(SRC, *rel.split('/')))
        r = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-i', src, '-map', '0:a:0', '-f', 'f32le', '-ac', '1', '-ar', str(MUSIC_SR), '-'], capture_output=True)
        assert r.returncode == 0 and len(r.stdout) > 1000, f'ffmpeg could not read {rel}: {r.stderr[-200:]}'
        a = np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
        n = int(round(loop_s * MUSIC_SR))
        # (ffmpeg honours the LAME header's gapless numbers: the decoded length IS the PCM length, to a few samples)
        assert abs(len(a) - n) <= int(0.003 * MUSIC_SR), f'{rel}: decoded {len(a) / MUSIC_SR:.4f} s, the README says {loop_s} s of PCM'
        a = a[:n] if len(a) >= n else np.concatenate([a, a[:n - len(a)]])
        # its loudness: measured on the loop itself
        was, _ = lufs(a)
        want = MUSIC_LUFS + extra_db
        top = 10 ** (-1.8 / 20)                                                   # (a soft limiter on the overs only, under −1.8 dBFS: the MP3's own overshoot stays under −1)
        pad = int(MUSIC_PAD * MUSIC_SR)
        out = os.path.join(MUSIC_DIR, f'{name}.mp3')
        g = 10 ** ((want - was) / 20)
        for _ in range(3):                                                         # (encoded, measured AS SHIPPED, the gain corrected — until within 0.2 dB)
            y = a * g
            over = np.abs(y) > top * 0.9
            if over.any(): y = np.where(over, np.sign(y) * (top * 0.9 + (top - top * 0.9) * np.tanh((np.abs(y) - top * 0.9) / (top - top * 0.9))), y)
            padded = np.concatenate([y[-pad:], y, y[:pad]])
            r = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(MUSIC_SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{MUSIC_KBPS}k', '-ar', str(MUSIC_SR), '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', '-fflags', '+bitexact', out],
                               input=padded.astype(np.float32).tobytes(), capture_output=True)
            assert r.returncode == 0, f'ffmpeg could not write {name}: {r.stderr[-200:]}'
            now, peak = lufs(out)
            if abs(now - want) <= 0.2: break
            g *= 10 ** ((want - now) / 20)
        assert abs(now - want) <= 0.3 and peak <= -0.9, f'{name}: {now:.1f} LUFS (wanted {want:.1f}), peak {peak:.1f} dBFS'
        # THE SEAM, as shipped: the file decoded back — what follows the window's end IS what follows its start (the padding = the loop's
        # head), so the wrap is the music going on; checked at the window as written AND 25 ms off it (a decoder that keeps the MP3's delay)
        rb = subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-i', out, '-f', 'f32le', '-ac', '1', '-ar', str(MUSIC_SR), '-'], capture_output=True)
        b = np.frombuffer(rb.stdout, dtype=np.float32).astype(np.float64)
        k = int(0.3 * MUSIC_SR)
        for off in (0, int(0.025 * MUSIC_SR)):
            i0 = pad + off
            u, v = b[i0:i0 + k], b[i0 + n:i0 + n + k]
            c = float(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-12))
            assert c > 0.99, f'{name}: the seam does not match ({c:.4f} at {off} samples off)'
        size = os.path.getsize(out); total += size
        data[name] = {'look': look, 's': round(len(padded) / MUSIC_SR, 4), 'loop': round(n / MUSIC_SR, 4), 'at': MUSIC_PAD, 'lufs': round(now, 1), 'peak': round(peak, 1), 'kb': round(size / 1024)}
        print(f'  {rel} → {os.path.relpath(out, ROOT)}  {n / MUSIC_SR:.2f} s loop (+{MUSIC_PAD} s a side) · mono {MUSIC_SR // 1000} kHz {MUSIC_KBPS} kbps · {was:.1f} → {now:.1f} LUFS (peak {peak:.1f} dBFS) · {size / 1024:.0f} KB')
    extra = [f for f in os.listdir(MUSIC_DIR) if f.endswith('.mp3') and f[:-4] not in data]
    assert not extra, f'audio/sideways holds files the list does not name: {extra}'
    with open(MUSIC_DATA, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('// SIDEWAYS — THE MUSIC\'s NUMBERS (P5B — docs/sideways.md "THE MUSIC"). GENERATED by scripts/build-sideways-assets.py --only=music — never\n'
                 '// edited by hand. A song (audio/sideways/<name>.mp3, MONO 32 kHz): `look` · `s` the file\'s seconds · `loop` the loop\'s own length (s) + `at`\n'
                 '// where the player\'s loop window starts (the file is the loop PADDED either side: any window of that length is the seamless loop) ·\n'
                 '// `lufs` its loudness · `peak` (dBFS) · `kb`. `credit` = the line every page that plays it serves (music.js#MUSIC_CREDITS).\n'
                 f'export const MUSIC_REV = 1;\nexport const MUSIC_DATA = Object.freeze({{\n')
        for name, _, _, _, _, credit in MUSIC:
            fh.write(f"  '{name}': Object.freeze({json.dumps({**data[name], 'credit': credit}, ensure_ascii=False)}),\n")
        fh.write('});\n')
    with open(os.path.join(MUSIC_DIR, 'CREDITS.md'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('# SIDEWAYS — the music (P5B)\n\n'
                 'Cut to mono 32 kHz, levelled, padded for the seamless loop and saved as MP3 by `scripts/build-sideways-assets.py --only=music` from the\n'
                 'owner\'s delivery (`Downloads\\grok\\sideways\\music\\` + its `README.txt` — only read). The same lines are served on the pages that\n'
                 'play them (a `.md` never ships). **CC BY — attribution required.**\n\n| file | look | credit |\n| --- | --- | --- |\n')
        for name, _, _, _, look, credit in MUSIC:
            fh.write(f'| `{name}.mp3` | {look} | {credit} |\n')
    print(f'audio/sideways: {len(data)} songs, {total / 1024:.0f} KB in all (a phone fetches only its look\'s)')


ALONE = ('road', 'title', 'fx', 'audio', 'music')
if ONLY is not None and not (want('sky') and want('clouds')) and not all(o in ALONE for o in ONLY):
    sys.exit('sky-data.js is written from BOTH steps: run the script whole (no --only), or with --only=sky,clouds — or --only=road / --only=title / --only=fx / --only=audio / --only=music')
if want('road'):
    print('THE ROAD: the textures + the lamp + the sign'); road()
    rt = sum(os.path.getsize(os.path.join(ROAD, f)) for f in os.listdir(ROAD) if f.endswith('.webp'))
    print(f'assets/sideways/road: {rt / 1024:.0f} KB in all')
if want('title'):
    print('THE TITLE (P2C): the logo'); title()
if want('fx'):
    print('THE FIRE (P3A): the sprites'); fx()
if want('audio'):
    print('THE SOUND (P3B): the delivered MP3s, cut + levelled'); audio()
if want('music'):
    print('THE MUSIC (P5B): the driving songs, mono + levelled + padded for the loop'); music()
if ONLY is not None and all(o in ALONE for o in ONLY):
    sys.exit(0)
print('THE 8 SKY STAGES'); S = sky()
print('THE CLOUDS'); C = clouds()
credits(); write_data(S, C)
total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith('.webp'))
print(f'assets/sideways/sky: {total / 1024:.0f} KB in all (a look downloads its own four stages + the clouds)')
