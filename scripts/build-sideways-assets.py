#!/usr/bin/env python3
"""SIDEWAYS P2A + P2B + P2C + P3A — THE FILES IN (docs/sideways.md "THE ASSETS"): COPIES the owner's delivered pictures into the repo, small. The originals
(Downloads\\grok\\sideways\\ by default) are only READ — never moved, renamed or edited. FREEFALL's pattern (build-freefall-assets.py).

    python -P -E scripts/build-sideways-assets.py [source folder] [--only=sky,clouds,road,title,fx,audio,music]
    (-P -E: nothing is imported from the script's folder / the working folder / the environment; numpy lives in the user's site-packages,
     which -I would hide · Downloads\\NEON\\art-src\\sideways holds only the car's model: give the delivery's folder,
     Downloads\\grok\\sideways, for the other steps)

  THE SKY STAGES → assets/sideways/sky/night-1 + night-2.webp (U8: STARRY NIGHT, painted by code: sideways_starry.py, each with its -flow.webp) · day-1 + day-2.webp (U7: THE SUNSET, made with Grok) + their -melt
        night = sky\\starry\\starry-1.webp + starry-2.webp
        day   = sky\\sunset\\sunset-1-gold-v2.png + sunset-2-coral.png (2560 × 1440, halved; under the horizon's row: mirrored)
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
  THE SOUND (P3B, U4) → assets/sideways/audio/*.mp3 — Downloads\\NEON\\sideways-sounds-v2\\ + sideways-announcer\\takes\\ (made with
        ElevenLabs on the owner's paid plan) + four of P3B's sounds\\ (U6: the engine again): decoded through the imageio-ffmpeg package's own ffmpeg (pip
        install imageio-ffmpeg — the build machine has none on its PATH), cut, loudness-matched, saved as MP3 (the site's audio
        format). The loops are saved PADDED (any window of the loop's length is seamless: no click whatever a browser's MP3 decoder
        does with the lead-in). js/games/sideways/sound-data.js
        is GENERATED (seconds, loops, levels) · assets/sideways/audio/CREDITS.md. (THE STORM's rain + thunder: build-sideways-districts.py.)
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
_s = _ilu.spec_from_file_location('starry', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sideways_starry.py')); starry = _ilu.module_from_spec(_s); _s.loader.exec_module(starry)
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
    # (U8 - STARRY NIGHT: two painted skies, sideways_starry.py; the second one is the tunnel's windows' too)
    'night': [('starry-1', 'purple'), ('starry-2', 'indigo')],
    # (U7 - THE SUNSET: two paintings, 2560 x 1440 -> 1280 x 720)
    'day': [('sky/sunset/sunset-1-gold-v2.png', 'gold'), ('sky/sunset/sunset-2-coral.png', 'coral')],
}
# U7 - by day the horizon's row is the paintings' own; what lies under it is a marker colour, never seen: mirrored from above (a blurred read must not pull it in).
# The sky at the horizon, the sun's light + the water are named here (the owner's), not measured
DAY_HORIZON = 576
DAY_NAMED = {'gold': {'hor': 0xffb45c, 'sun': 0xffd873, 'sea': 0x0b5a74}, 'coral': {'hor': 0xff7a6a, 'sun': 0xff9a5a, 'sea': 0x24507e}}
# U8 - by night the palette is named too: how the haze, the water, the clouds' edges and the towers go with each painting, judged on a phone's screen
NIGHT_NAMED = {'purple': (0x1a195c, 0x5d3499, 0xba3995, 0xf9ce6b, 0x4c2386), 'indigo': (0x0a1038, 0x2c4aa0, 0xc07a78, 0xffb45c, 0x1a2a6e)}
MELTS = {'gold': 'melt-gold', 'coral': 'melt-coral'}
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
            if look == 'night':
                out = os.path.join(OUT, f'night-{i + 1}.webp'); starry.night(rel, out); rgb = lambda c: [c >> 16, c >> 8 & 255, c & 255]
                rows.append({'name': name, 'file': f'night-{i + 1}.webp', 'horizon': 551, 'sunRow': 550, **{k: rgb(c) for k, c in zip(('top', 'mid', 'hor', 'sun', 'sea'), NIGHT_NAMED[name])}})
                print(f'  {rel} → {os.path.relpath(out, ROOT)}  {kb(out)}'); continue
            starry.melt(MELTS[name], os.path.join(OUT, f'day-{i + 1}.webp'))
            im = Image.open(art_src.need(os.path.join(SRC, *rel.split('/')))).convert('RGB')
            day = look == 'day'
            if day:
                assert im.size == (W * 2, H * 2), f'{rel}: {im.size}'
                a = np.asarray(im.resize((W, H), Image.LANCZOS)).copy()
                a[DAY_HORIZON:] = a[DAY_HORIZON - 1:DAY_HORIZON - 1 - (H - DAY_HORIZON):-1]
                im = Image.fromarray(a, 'RGB')
            assert im.size == (W, H), f'{rel}: {im.size} (the stages are 1280 × 720 — kept at their real size)'
            a = np.asarray(im)
            out = os.path.join(OUT, f'{look}-{i + 1}.webp')
            im.save(out, 'WEBP', quality=SKY_Q, method=6, use_sharp_yuv=True)
            b = np.asarray(Image.open(out).convert('RGB'))
            assert b.shape == a.shape
            hz = DAY_HORIZON if day else horizon(a)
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
            if day:
                pal.update({k: [v >> 16, v >> 8 & 255, v & 255] for k, v in DAY_NAMED[name].items()})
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
    # (the sections after the first — the weather zones' skies, the starry night — are written by hand: kept)
    path = os.path.join(OUT, 'CREDITS.md'); old = open(path, encoding='utf-8').read() if os.path.exists(path) else ''
    rest = old[old.index('\n## '):] if '\n## ' in old else ''
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('# SIDEWAYS — the sky\n\n'
                'The two sky stages by day (THE SUNSET, SIDEWAYS U7: `day-1.webp` gold, `day-2.webp` coral) and the clouds (`clouds.webp`): **made with Grok for this game**. The night: "Starry Night" below.\n'
                'No licence needed, no credit required (the delivery: `Downloads\\grok\\sideways\\look\\` — its `README.md` + each folder\'s `notes.txt`; the day\'s: `Downloads\\grok\\sideways\\sky\\sunset\\`, halved from 2560 × 1440).\n\n'
                'Built by `scripts/build-sideways-assets.py` (the pictures are kept at their real size, 1280 × 720 — never upscaled).\n'
                'The water\'s ripple map is FREEFALL\'s (`assets/freefall/fx/water-normal.webp`, made with Grok for FREEFALL — reused, no copy).\n' + rest)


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


# ---- THE SOUND (P3B, new in U4 — docs/sideways.md "THE SOUND"): the owner's delivered takes (only READ) → assets/sideways/audio/
#   decoded through ffmpeg (the imageio-ffmpeg package's own binary: the build machine has no ffmpeg on its PATH), worked on as numbers,
#   saved as MP3 (the site's audio format — mono 44.1 kHz 96 kbps).
#   A LOOP is saved PADDED: [its last PAD seconds][the loop][its first PAD seconds] — ANY window of the loop's own length inside the file is
#   the seamless loop, so the player's loop points (LOOP_AT … + the length) hold whatever lead-in a browser's MP3 decoder leaves or trims.
#   LOUDNESS: the K-weighted level of a sound's loudest 100 ms (`loud`) + the same through A PHONE's SPEAKER (`phone`: nothing under ≈ 350 Hz).
#   Every take is matched to its level below under a soft limiter; THE MIX (sounds.js) does the rest.
#   js/games/sideways/sound-data.js — GENERATED: each file's seconds, its loop, its levels.
AUDIO = os.path.join(ROOT, 'assets', 'sideways', 'audio')
SOUND_DATA = os.path.join(ROOT, 'js', 'games', 'sideways', 'sound-data.js')
SR = 44100
LOOP_PAD, LOOP_AT = 0.2, 0.15
CC0 = 'CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/)'
SND_V2 = 'neon:sideways-sounds-v2/'
SAY = 'neon:sideways-announcer/takes/'
SAY_V3 = 'neon:sideways-sounds-v3/takes/'      # (U8 + U9: the owner's two picks; nothing else of that folder is used)
MADE = "made with ElevenLabs sound effects, December 27, 2026 (the owner's paid plan: no attribution required; credited all the same)"
VOICE = "made with ElevenLabs — the announcer's voice, December 26, 2026 (the owner's paid plan: no attribution required; credited all the same)"
# the four of P3B that stay (out name, the delivery's file, what it is, its credit line) — U6: THE ENGINE is its loop again
SND_KEPT = [
    ('engine-loop', 'sounds/sfx-engine-loop.mp3', 'THE ENGINE (a loop)', f'"car rev.wav" by erik90 (https://freesound.org/people/erik90/sounds/181460/) — {CC0}'),
    ('screech-loop', 'sounds/sfx-drift-screech-loop.mp3', 'THE DRIFT SCREECH (a loop)', f'"Chrysler LHS tire squeal 04 (04-25-2009).wav" by audible-edge (https://freesound.org/people/audible-edge/sounds/71739/) — {CC0}'),
    ('grip-chirp', 'sounds/sfx-grip-chirp.mp3', 'THE GRIP CHIRP', f'"tire_skid_02" by loganzsound (https://freesound.org/people/loganzsound/sounds/774265/) — {CC0}'),
    ('corner-blip', 'sounds/sfx-corner-blip.mp3', 'A CORNER CLEARED', f'made for this game (synthesised) — {CC0}'),
]
# U4's LOOPS: (out name, the pick in loops\, what it is, its level: ('loud' | 'phone', dB), its presence: a bell (Hz, q, dB) or None).
SND_LOOPS = [
    ('scrape-loop', 'scrape-loop_1', 'THE SCRAPE (a loop)', ('loud', -14.5), None),
    ('siren-loop', 'siren-loop_1', 'THE COP CHASE — THE SIREN (a loop)', ('loud', -13.2), None),
]
# U4's ONE-SHOTS: (out name, the pick, what it is, its `loud` in dB)
SND_SHOTS = [
    ('perfect-blast-1', 'perfect-blast_1', 'PERFECT — THE BLAST, take 1', -9.0),
    ('perfect-blast-5', 'perfect-blast_5', 'PERFECT — THE BLAST, take 5', -9.0),
    ('perfect-blast-3', 'perfect-blast_3', 'PERFECT — THE BLAST, take 3', -9.0),
    ('explosion', 'explosion_2', 'A BIG STREAK — the explosion', -9.0),
    ('double-bang', 'double-bang_1', 'BIG GEAR — two bangs, the second the bigger', -9.0),
    ('nuke-ignite', 'nuke-ignite_2', 'NUCLEAR lights up', -10.0),
    ('pop-small', 'pop-small_1', 'A BACKFIRE — a small pop', -12.5),
    ('pop-big', 'pop-big_2', 'A BACKFIRE — a big pop', -10.5),
    ('crackle', 'crackle_3', 'A BACKFIRE — a burst of crackles', -12.0),
    ('gear-up', 'gear-up_3', 'GEAR UP', -10.5),
    ('pop-ups', 'pop-ups_1', 'THE POP-UP HEADLIGHTS', -13.0),
    ('gem', 'gem_1', "GOLD GEMS — the grab's chime", -13.0),
    ('streak-up', 'streak-up_3', 'HOT STREAK — a level reached', -12.0),
    ('flame-out', 'flame-out_1', 'HOT STREAK — the flame goes out', -13.0),
    ('near-miss', 'near-miss_1', 'THE NEAR MISS', -13.0),
    ('jump', 'jump_1', "THE JUMP's launch", -12.5),
    ('landing', 'landing_1', "THE JUMP's touchdown", -10.0),
    ('car-crash', 'car-crash_1', 'HIT A CAR', -10.5),
    ('barrier-hit', 'barrier-hit_2', "THE CRASH — the barrier's clang", -10.5),
    ('glass', 'glass_2', "THE CRASH's glass", -11.0),
    ('fall', 'fall_1', 'THE FALL', -13.0),
    ('splash', 'splash_1', 'THE SPLASH far below', -13.0),
    ('horn-car', 'horn-car_1', "THE NEAR MISS's horn — a car's", -13.0),
    ('horn-truck', 'horn-truck_1', "THE NEAR MISS's horn — a truck's", -12.5),
    ('air-brake', 'air-brake_3', "SMART TRAFFIC — a semi's AIR BRAKE", -14.0),
    ('whoop', 'whoop_1', 'THE COP CHASE — the WHOOP as the cop lights up', -12.0),
    ('cop-wreck', 'cop-wreck_2', 'THE WRECK — the cop slams into the car you threaded', -10.5),
]
SND_SAY = [
    ('say-nuclear', 'B_nuclear_2', 'THE ANNOUNCER — NUCLEAR', -11.0),
    ('say-nuclear-2', 'B_nuclear_1', 'THE ANNOUNCER — NUCLEAR, the second take (U7: the two in turn)', -11.0),
    ('say-tunnel', 'B_tunnel_2', 'THE ANNOUNCER — the tunnel', -11.0),
    ('say-busted', 'B_busted_2', 'THE ANNOUNCER — BUSTED', -11.0),
    ('say-record', 'B_record_1', 'THE ANNOUNCER — NEW RECORD', -11.0),
    ('say-unstoppable', 'say-unstoppable_1', 'THE ANNOUNCER — UNSTOPPABLE, a streak of 20 (U8)', -11.0),
    ('say-impossible', 'say-impossible_1', 'THE ANNOUNCER — IMPOSSIBLE, a streak of 30 (U9)', -11.0),
]
# THE STORM's two are scripts/build-sideways-districts.py's own: never this list's
STORM_SOUNDS = ('rain-loop', 'thunder')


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
    def to_loud(x, target, top=0.89, measure=None):
        """gain to the target loudness, the peaks held under `top` by the soft limiter (the gain is searched: the limiter takes some back)"""
        lo, hi = -30.0, 40.0
        for _ in range(22):
            g = (lo + hi) / 2
            if (measure or loud)(soft(x * 10 ** (g / 20), top)) < target: lo = g
            else: hi = g
        return soft(x * 10 ** ((lo + hi) / 2 / 20), top)
    db = lambda v: 20 * np.log10(max(v, 1e-9))

    built, data = {}, {}
    def keep(name, x, kbps=96, **more):
        out = enc(x, name, kbps)
        # (an MP3 decodes a little over what went in: a file that would touch full scale is brought down and saved again)
        pk = np.abs(dec(f'repo:assets/sideways/audio/{name}.mp3')).max()
        if pk > 0.995 and name not in [k[0] for k in SND_KEPT]:
            x = x * (0.98 / pk); out = enc(x, name, kbps)
        data[name] = {'s': round(len(x) / SR, 4), 'loud': round(float(loud(x)), 1), 'phone': round(float(phone(x)), 1), 'peak': round(db(np.abs(x).max()), 1), **more}
        built[name] = out
        print(f'  → {os.path.relpath(out, ROOT)}  {os.path.getsize(out) / 1024:.1f} KB · {len(x) / SR:.3f} s · loud {data[name]["loud"]:.1f} dB · on a phone {data[name]["phone"]:.1f} dB · peak {data[name]["peak"]:.1f} dB (decoded: {db(pk):.1f}){"".join(f" · {k} {v}" for k, v in more.items())}', flush=True)

    def tones(a):
        """THE ENGINE's own notes, over its whole loop: `tone` the strongest (Hz) · `hi` the strongest above 1250 Hz, dB against it (at the highest pitch
        it is ever played at, 1.19, that is what lies above 1.5 kHz: tests/sideways-sound.test.mjs)"""
        P = np.abs(np.fft.rfft(a * np.hanning(len(a)))) ; f = np.fft.rfftfreq(len(a), 1 / SR)
        return {'tone': round(float(f[np.argmax(P)]), 1), 'hi': round(db(P[f > 1250].max()) - db(P.max()), 1)}

    def loop(name, rel, shape=None, lap=0.0):
        a = dec(rel)
        if lap:                                                          # (its end laid over its start, equal power: the loop is that much shorter)
            k = int(lap * SR); w = np.linspace(0, np.pi / 2, k); a = np.concatenate([a[:k] * np.sin(w) + a[-k:] * np.cos(w), a[k:-k]])
        n = len(a)
        # THE SEAM, measured: the jump across the wrap against the sound's own typical step from sample to sample
        step = np.median(np.abs(np.diff(a))); jump = abs(a[0] - a[-1])
        lv = lambda s: db(np.sqrt(np.mean(s ** 2)))
        assert jump <= 6 * step + 1e-4, f'{rel}: a click at the loop point (jump {jump:.4f}, a typical step {step:.4f})'
        assert abs(lv(a[:int(0.04 * SR)]) - lv(a[-int(0.04 * SR):])) < 3.0, f'{rel}: the level steps at the loop point'
        if shape: a = shape(a)
        p = int(LOOP_PAD * SR)
        x = np.concatenate([a[-p:], a, a[:p]])
        if np.abs(x).max() > 0.89: x = x * (0.89 / np.abs(x).max())
        keep(name, x, loop=round(n / SR, 6), at=LOOP_AT, **(tones(a) if name == 'engine-loop' else {}))
        print(f'      its seam: a jump of {jump / max(step, 1e-9):.2f} typical steps · the level across it {lv(a[:int(0.04 * SR)]) - lv(a[-int(0.04 * SR):]):+.2f} dB · padded {LOOP_PAD} s either side')

    def wrap_filt(a, *f):
        """a filter over a LOOP: run over three laps, the middle one kept (the filter's memory is the loop's own)"""
        n = len(a); return filt(np.concatenate([a, a, a]), *f)[n:2 * n]

    # THE FOUR THAT STAY (P3B), exactly as they were built: the engine's loop (a little presence: its strongest tone, 169 Hz, is under a phone's speaker,
    # its harmonics carry it there) · the screech's · the chirp + the blip as delivered (a peak never over −1 dB)
    loop('engine-loop', SND_KEPT[0][1], lambda a: wrap_filt(wrap_filt(a, 'peak', 620, 0.8, 5.0), 'hp', 55, 0.7))
    loop('screech-loop', SND_KEPT[1][1])
    for name, rel, _, _ in SND_KEPT[2:]:
        a = dec(rel); keep(name, soft(a, 0.89) if np.abs(a).max() > 0.89 else a)

    # U4 — THE LOOPS: the picks are seamless already; the level (+ a bell) is a loop's own, so the seam stays seamless
    def level(want, bell):
        how, target = want; measure = phone if how == 'phone' else loud
        return lambda a: to_loud(wrap_filt(a, 'peak', *bell) if bell else a, target, measure=measure)
    # (THE SCRAPE dips 3 dB as it wraps, more than anywhere inside it: heard every 2 s — its end laid over its start)
    for name, src, _, want, bell in SND_LOOPS: loop(name, f'{SND_V2}loops/{src}.wav', level(want, bell), 0.1 if name == 'scrape-loop' else 0.0)

    # U4 — THE ONE-SHOTS + THE ANNOUNCER: cut + level only, never another take. The head: from 6 ms before the sound starts (a pop's sound is
    # ON its flame) · the level: matched under the soft limiter · the tail: cut where it has fallen 45 dB under the peak, a short fade
    def trim(a, head=-34.0, tail=-45.0, fout=0.04):
        pk = np.abs(a).max(); w = int(0.01 * SR); env = np.convolve(np.abs(a), np.ones(w) / w, mode='same')
        on = max(0, int(np.argmax(np.abs(a) > pk * 10 ** (head / 20))) - int(0.006 * SR))
        end = min(len(a), int(np.nonzero(env > pk * 10 ** (tail / 20))[0][-1]) + int(0.02 * SR))
        return fade(a[on:end], 0.002 if on else 0.0, min(fout, (end - on) / SR / 3))
    def second_bang(a):
        """DOUBLE BANG arrives as two equal bangs: the first turned down (the limiter holds the second at the top), so the second is the bigger"""
        w = int(0.005 * SR); e = np.convolve(a ** 2, np.ones(w) / w, mode='same')
        lo, hi = int(0.1 * SR), int(0.4 * SR)
        rise = e[lo + w:hi + w] / (e[lo - w:hi - w] + 1e-4); at = lo + int(np.argmax(rise)) - int(0.004 * SR)
        g = np.ones(len(a)); g[:at] = BANG_ONE; r = int(0.006 * SR); g[at - r:at] = np.linspace(BANG_ONE, 1, r)
        out = a * g
        return out, at
    BANG_ONE = 10 ** (-6 / 20)
    TOP = {'perfect-blast-1': 0.76}                                    # (its crack comes 3 dB hotter out of the MP3: held lower, so the three blasts stay matched)
    for name, src, _, target in SND_SHOTS + SND_SAY:
        a = dec(f'{SAY_V3 if src.startswith("say-") else SAY if name.startswith("say-") else f"{SND_V2}takes/"}{src}.mp3')
        was, long = loud(a), len(a) / SR
        if name == 'double-bang': a, at = second_bang(a)
        if name == 'crackle': a = fade(a[:int(0.68 * SR)], 0.0, 0.06)        # (five pops, then nothing worth its bytes)
        x = trim(to_loud(a, target, TOP.get(name, 0.89)), head=-24.0 if name.startswith('say-') else -34.0)
        if name == 'double-bang':
            k = at   # (it starts at its first sample: no head was cut)
            one, two = loud(x[:k]), loud(x[k:])
            print(f'      its second bang at {at / SR:.3f} s: {two - one:+.1f} dB on the first'); assert two - one >= 2.0, "DOUBLE BANG's second is the bigger"
        assert abs(loud(x) - target) <= 0.6, f'{name}: {loud(x):.1f} dB, not {target}'
        keep(name, x)
        print(f'      it arrived at {was:.1f} dB, {long:.3f} s')

    total = sum(os.path.getsize(p) for p in built.values())
    rows = ([(n, w, c) for n, _, w, c in SND_KEPT] + [(n, w, f'`{s}` — {MADE}') for n, s, w, _, _ in SND_LOOPS]
            + [(n, w, f'`{s}` — {MADE}') for n, s, w, _ in SND_SHOTS] + [(n, w, f'`{s}` — {VOICE.replace("December 26", "December 29") if s.startswith("say-") else VOICE}') for n, s, w, _ in SND_SAY])
    names = [r[0] for r in rows]
    assert sorted(names) == sorted(built), f'every sound of the list is built: {sorted(set(names) ^ set(built))}'
    with open(SOUND_DATA, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('// SIDEWAYS — THE SOUNDS\' NUMBERS (P3B, U4 — docs/sideways.md "THE SOUND"). GENERATED by scripts/build-sideways-assets.py --only=audio — never\n'
                 '// edited by hand. A file: `s` its seconds · `loop` a loop\'s own length (s) + `at` where the player\'s loop window starts (the file is the\n'
                 '// loop PADDED either side: any window of that length is the seamless loop) · the engine\'s: `tone` its strongest tone (Hz), `hi` the strongest above 1250 Hz (dB against it) ·\n'
                 '// `loud` the K-weighted level of its loudest 100 ms (dB) · `phone` the same through a phone\'s speaker (nothing under ≈ 350 Hz) · `peak` (dB).\n'
                 f'export const SOUND_REV = 2;\nexport const SOUND_KB = {total / 1024:.0f};\nexport const SOUND_DATA = Object.freeze({{\n')
        for nme in names:
            fh.write(f"  '{nme}': Object.freeze({json.dumps(data[nme])}),\n")
        fh.write('});\n')
    # (THE STORM's section is kept as it stands: this build never drops another's credit)
    cpath = os.path.join(AUDIO, 'CREDITS.md')
    keep_tail = ''
    if os.path.exists(cpath):
        with open(cpath, encoding='utf-8') as fh: old = fh.read()
        k = old.find('\n## THE DISTRICTS')
        if k >= 0: keep_tail = old[k:]
    with open(cpath, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('# SIDEWAYS — the sounds (P3B, U4)\n\n'
                 'Cut, levelled and saved as MP3 by `scripts/build-sideways-assets.py --only=audio` from the owner\'s deliveries\n'
                 '(`Downloads\\NEON\\sideways-sounds-v2\\` + `Downloads\\NEON\\sideways-announcer\\` + two of `sideways-sounds-v3\\` — made with ElevenLabs on his paid plan — and four\n'
                 'of `Downloads\\grok\\sideways\\sounds\\`; all only read). The same lines are on the lab\'s panel (a `.md` never ships).\n\n'
                 '| file | what | from |\n| --- | --- | --- |\n')
        for nme, what, cr in rows:
            fh.write(f'| `{nme}.mp3` | {what} | {cr} |\n')
        fh.write('\nReused, not copied: JAYWALK\'s `audio/jaywalk/new-best.mp3` (YOUR BEST — `audio/jaywalk/CREDITS.md`) · OVERCLOCK\'s starting bell.\n')
        fh.write(keep_tail)
    print(f'assets/sideways/audio: {len(built)} files, {total / 1024:.0f} KB in all')
    extra = [f for f in os.listdir(AUDIO) if f.endswith('.mp3') and f[:-4] not in built and f[:-4] not in STORM_SOUNDS]
    assert not extra, f'assets/sideways/audio holds files the list does not name: {extra}'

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
    print('THE SOUND (P3B, U4): the delivered takes, cut + levelled'); audio()
if want('music'):
    print('THE MUSIC (P5B): the driving songs, mono + levelled + padded for the loop'); music()
if ONLY is not None and all(o in ALONE for o in ONLY):
    sys.exit(0)
print('THE SKY STAGES'); S = sky()
print('THE CLOUDS'); C = clouds()
credits(); write_data(S, C)
total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith('.webp'))
print(f'assets/sideways/sky: {total / 1024:.0f} KB in all (a look downloads its own two stages + the clouds, by day the melts behind the opening)')
